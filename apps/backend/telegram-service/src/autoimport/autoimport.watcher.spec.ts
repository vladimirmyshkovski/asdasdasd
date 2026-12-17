import { AutoImportWatcher } from './autoimport.watcher';
import { AutoImportAppState } from './dto';

/**
 * The watcher imports only the messages that are published while it listens
 * to the channel: the history of the channel is never read, so a message that
 * was published before the watcher started is not imported.
 */
describe('AutoImportWatcher', () => {
  const app: AutoImportAppState = {
    id: 'app-1',
    organizationId: 'org-1',
    apiId: '20016987',
    apiHash: 'hash',
    sessionString: 'session',
    channels: [
      {
        id: 'channel-1',
        username: 'test_channel_nm12',
        channelId: '2077077918',
        accessHash: 'access-hash',
        lastImportedTgId: null,
      },
    ],
  };

  /** Handlers that the watcher registered on the MTProto client. */
  const handlers: Array<(event: never) => void> = [];

  const client = {
    addEventHandler: (handler: (event: never) => void) => {
      handlers.push(handler);
    },
    removeEventHandler: jest.fn(),
  };

  const database = {
    getAutoImportApps: jest.fn(),
  };
  const leader = {
    isLeader: jest.fn(() => true),
    acquire: jest.fn(async () => true),
    refresh: jest.fn(async () => true),
    release: jest.fn(async () => undefined),
  };
  const clientProvider = {
    getClient: jest.fn(() => client),
    setManualMode: jest.fn(),
    connect: jest.fn(async () => undefined),
    disconnect: jest.fn(async () => undefined),
  };
  const service = {
    enqueue: jest.fn(async () => undefined),
    enqueueSync: jest.fn(async () => undefined),
  };

  function buildWatcher() {
    return new AutoImportWatcher(
      database as never,
      leader as never,
      clientProvider as never,
      service as never,
    );
  }

  /** Starts the watcher: the timers are not needed in the tests. */
  async function start(watcher: AutoImportWatcher): Promise<void> {
    await (watcher as unknown as { tick(): Promise<void> }).tick();
  }

  function message(id: number, groupedId?: string) {
    return {
      id,
      groupedId,
      peerId: { className: 'PeerChannel', channelId: '2077077918' },
    };
  }

  beforeEach(() => {
    jest.clearAllMocks();
    handlers.length = 0;
    database.getAutoImportApps.mockResolvedValue([app]);
  });

  it('imports nothing until a message arrives', async () => {
    const watcher = buildWatcher();

    await start(watcher);

    expect(clientProvider.connect).toHaveBeenCalledWith(20016987);
    expect(service.enqueue).not.toHaveBeenCalled();
  });

  it('imports a message that arrives while the watcher listens', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[0]({ message: message(42) } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).toHaveBeenCalledWith({
      channelId: 'channel-1',
      organizationId: 'org-1',
      messageIds: ['42'],
      groupedId: undefined,
    });
  });

  it('ignores a message of a channel that is not watched', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[0]({
      message: {
        id: 42,
        peerId: { className: 'PeerChannel', channelId: '999' },
      },
    } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).not.toHaveBeenCalled();
  });

  it('skips a message that was imported before', async () => {
    database.getAutoImportApps.mockResolvedValue([
      {
        ...app,
        channels: [{ ...app.channels[0], lastImportedTgId: 42 }],
      },
    ]);
    const watcher = buildWatcher();
    await start(watcher);

    handlers[0]({ message: message(42) } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).not.toHaveBeenCalled();
  });

  it('imports a message that is newer than the watermark', async () => {
    database.getAutoImportApps.mockResolvedValue([
      {
        ...app,
        channels: [{ ...app.channels[0], lastImportedTgId: 41 }],
      },
    ]);
    const watcher = buildWatcher();
    await start(watcher);

    handlers[0]({ message: message(42) } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).toHaveBeenCalledWith(
      expect.objectContaining({ messageIds: ['42'] }),
    );
  });

  it('imports an album as a single job', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[1]({
      messages: [message(10, 'album-7'), message(11, 'album-7')],
    } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).toHaveBeenCalledWith({
      channelId: 'channel-1',
      organizationId: 'org-1',
      messageIds: ['10', '11'],
      groupedId: 'album-7',
    });
  });

  it('ignores a single message of an album', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[0]({ message: message(10, 'album-7') } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueue).not.toHaveBeenCalled();
  });

  it('synchronizes a message that was edited', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[2]({
      message: { ...message(42), editDate: 1700000000 },
    } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueueSync).toHaveBeenCalledWith(
      {
        channelId: 'channel-1',
        organizationId: 'org-1',
        editedMessageIds: ['42'],
        deletedMessageIds: [],
      },
      'edit-42-1700000000',
    );
  });

  it('ignores an edit of a channel that is not watched', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[2]({
      message: {
        id: 42,
        editDate: 1700000000,
        peerId: { className: 'PeerChannel', channelId: '999' },
      },
    } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueueSync).not.toHaveBeenCalled();
  });

  it('synchronizes the messages that were deleted', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[3]({
      deletedIds: [10, 11],
      peer: { className: 'PeerChannel', channelId: '2077077918' },
    } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueueSync).toHaveBeenCalledWith(
      {
        channelId: 'channel-1',
        organizationId: 'org-1',
        editedMessageIds: [],
        deletedMessageIds: ['10', '11'],
      },
      expect.stringContaining('del-10-11-'),
    );
  });

  it('ignores a deletion without a peer — the chat of the message is unknown', async () => {
    const watcher = buildWatcher();
    await start(watcher);

    handlers[3]({ deletedIds: [10] } as never);
    await new Promise((resolve) => setImmediate(resolve));

    expect(service.enqueueSync).not.toHaveBeenCalled();
  });
});
