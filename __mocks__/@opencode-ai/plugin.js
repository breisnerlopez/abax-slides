module.exports = {
  tool: jest.fn((config) => ({
    ...config,
    execute: config.execute || jest.fn()
  }))
};