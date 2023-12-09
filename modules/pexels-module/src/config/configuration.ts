export default () => ({
  redis: {
    url: 'redis://localhost:6379',
  },
  auth_token: 'a7A5NN0NDGt24x2HdyTRyFeSLNoxCyvRr70BOk1isi7CMLLouucenEQT',
});

export interface PexelsModuleConfig {
  redis: {
    url: 'string';
  };
  auth_token: 'string';
}
