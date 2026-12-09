import { resolveGrpcUrl } from './grpc-url';

describe('resolveGrpcUrl', () => {
  it('defaults to 0.0.0.0:4002', () => {
    expect(resolveGrpcUrl({})).toBe('0.0.0.0:4002');
  });

  it('reads CMS_SERVICE_HOST/PORT', () => {
    expect(
      resolveGrpcUrl({ CMS_SERVICE_HOST: '1.2.3.4', CMS_SERVICE_PORT: '5000' }),
    ).toBe('1.2.3.4:5000');
  });

  it('falls back to legacy MESSAGE_SERVICE_* names', () => {
    expect(
      resolveGrpcUrl({
        MESSAGE_SERVICE_HOST: '0.0.0.0',
        MESSAGE_SERVICE_PORT: '4002',
      }),
    ).toBe('0.0.0.0:4002');
  });

  it('throws instead of listening on a NaN port', () => {
    expect(() => resolveGrpcUrl({ CMS_SERVICE_PORT: 'not-a-port' })).toThrow(
      'Invalid cms-service gRPC port: NaN',
    );
    expect(() => resolveGrpcUrl({ CMS_SERVICE_PORT: '70000' })).toThrow(
      'Invalid cms-service gRPC port: 70000',
    );
  });
});
