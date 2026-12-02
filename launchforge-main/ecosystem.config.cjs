// Non-docker deployment: run both processes under pm2.
// Usage:
//   npm ci
//   npm run build
//   npx pm2 start ecosystem.config.cjs
//   npx pm2 save && npx pm2 startup   # survive reboots
module.exports = {
  apps: [
    {
      name: "launchforge-web",
      script: "node_modules/.bin/next",
      args: "start -p 3000",
      env: {
        NODE_ENV: "production",
        EXPRESS_API_URL: "http://localhost:4000",
      },
    },
    {
      name: "launchforge-api",
      script: "server/index.mjs",
      env: {
        NODE_ENV: "production",
        EXPRESS_PORT: "4000",
        DATABASE_URL:
          "postgres://launchforge:launchforge@localhost:5432/launchforge",
      },
    },
  ],
};
