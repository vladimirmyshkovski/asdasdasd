import { TeamServiceErrorCode } from '@kvads/proto/target/auth/team.pb';
import { TeamService } from './team.service';

describe('TeamService', () => {
  function build() {
    const provider = {
      createTeam: jest.fn(),
      listMembersByOrgId: jest.fn(),
      findFirstMemberByOrgId: jest.fn(),
      updateTeam: jest.fn(),
      deleteTeam: jest.fn(),
      getTeamById: jest.fn(),
      getTeamsByOrgId: jest.fn(),
    };
    return { service: new TeamService(provider as never), provider };
  }

  it('attributes a new team to the calling member', async () => {
    const { service, provider } = build();
    provider.listMembersByOrgId.mockResolvedValue([
      { id: 'member-1', account: { id: 'account-1' } },
      { id: 'member-2', account: { id: 'account-2' } },
    ]);
    provider.createTeam.mockResolvedValue({
      id: 'team-1',
      slug: 'team-one',
      name: 'Team One',
    });

    const response = await service.createTeam({
      organizationId: 'org-1',
      name: 'Team One',
      accountId: 'account-2',
    } as never);

    expect(provider.listMembersByOrgId).toHaveBeenCalledWith('org-1');
    expect(provider.findFirstMemberByOrgId).not.toHaveBeenCalled();
    expect(provider.createTeam).toHaveBeenCalledWith(
      expect.objectContaining({ creatorMemberId: 'member-2' }),
    );
    expect(response.success?.id).toBe('team-1');
  });

  it('rejects a creator that is not a member of the organization', async () => {
    const { service, provider } = build();
    provider.listMembersByOrgId.mockResolvedValue([]);

    const response = await service.createTeam({
      organizationId: 'org-1',
      name: 'Team One',
      accountId: 'account-2',
    } as never);

    expect(response.error?.code).toBe(
      TeamServiceErrorCode.TEAM_INVALID_ARGUMENT,
    );
    expect(provider.createTeam).not.toHaveBeenCalled();
  });

  it('keeps the first-member fallback for legacy callers', async () => {
    const { service, provider } = build();
    provider.findFirstMemberByOrgId.mockResolvedValue({ id: 'member-1' });
    provider.createTeam.mockResolvedValue({
      id: 'team-1',
      slug: 'team-one',
      name: 'Team One',
    });

    await service.createTeam({
      organizationId: 'org-1',
      name: 'Team One',
    } as never);

    expect(provider.findFirstMemberByOrgId).toHaveBeenCalledWith('org-1');
    expect(provider.listMembersByOrgId).not.toHaveBeenCalled();
  });

  it('returns ENTITY_NOT_FOUND when update matches nothing', async () => {
    const { service, provider } = build();
    provider.updateTeam.mockResolvedValue(null);

    const response = await service.updateTeam({
      id: 'team-1',
      organizationId: 'org-1',
      name: 'Renamed',
    } as never);

    expect(response.error?.code).toBe(
      TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
    );
  });

  it('returns ENTITY_NOT_FOUND when delete matches nothing', async () => {
    const { service, provider } = build();
    provider.deleteTeam.mockResolvedValue(null);

    const response = await service.deleteTeam({
      id: 'team-1',
      organizationId: 'org-1',
    } as never);

    expect(provider.deleteTeam).toHaveBeenCalledWith({
      id: 'team-1',
      organizationId: 'org-1',
    });
    expect(response.error?.code).toBe(
      TeamServiceErrorCode.TEAM_ENTITY_NOT_FOUND,
    );
  });

  it('keeps the database id when listing teams', async () => {
    const { service, provider } = build();
    provider.getTeamsByOrgId.mockResolvedValue([
      {
        id: 'team-uuid',
        slug: 'team-one',
        name: 'Team One',
        isPublic: false,
      },
    ]);

    const response = await service.listTeamsByOrgId({
      organizationId: 'org-1',
    } as never);

    expect(response.success?.teams?.[0]?.id).toBe('team-uuid');
    expect(response.success?.teams?.[0]?.slug).toBe('team-one');
  });
});
