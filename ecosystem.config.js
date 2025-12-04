module.exports = {
  apps: [{
    name: 'astraveda',
    script: 'npm',
    args: 'start',
    cwd: '/var/www/astraveda',
    instances: 2,
    exec_mode: 'cluster',
    autorestart: true,
    watch: false,
    max_memory_restart: '1G',
    env: {
      NODE_ENV: 'production',
      PORT: 3000
    },
    env_production: {
      NODE_ENV: 'production',
      PORT: 3000,
      NODE_OPTIONS: '--max-old-space-size=2048'
    },
    error_file: '/var/log/astraveda/error.log',
    out_file: '/var/log/astraveda/out.log',
    log_file: '/var/log/astraveda/combined.log',
    time: true,
    log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    merge_logs: true,
    min_uptime: '10s',
    max_restarts: 10
  }]
}

