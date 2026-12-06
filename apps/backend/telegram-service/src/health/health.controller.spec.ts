import { HealthController } from './health.controller';

describe('HealthController', () => {
  it('reports SERVING for grpc.health.v1 Check', () => {
    expect(new HealthController().check()).toEqual({ status: 1 });
  });
});
