module.exports = {
  apps: [
    {
      name: 'medical-tourism-api',
      script: 'dist/server.js',
      cwd: '/path/to/medical-tourism-project/backend/api',
      instances: 2,
      exec_mode: 'cluster',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development',
        PORT: 3001,
      },
      env_production: {
        NODE_ENV: 'production',
        PORT: 3001,
        NODE_OPTIONS: '--max-old-space-size=2048',
      },
      error_file: '/var/log/medical-tourism/api-error.log',
      out_file: '/var/log/medical-tourism/api-out.log',
      log_file: '/var/log/medical-tourism/api-combined.log',
      time: true,
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      min_uptime: '10s',
      max_restarts: 10,
      restart_delay: 4000,
    },
  ],
};
