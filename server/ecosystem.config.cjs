module.exports = {
  apps: [
    {
      name: 'countdown-server',
      script: 'server.js',
      // 在生产环境中建议开启集群模式以利用多核性能
      // 如果服务器内存较小，可以设置为 1
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'development'
      },
      env_production: {
        NODE_ENV: 'production'
      },
      // 日志配置
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
      error_file: './logs/pm2-error.log',
      out_file: './logs/pm2-out.log',
      merge_logs: true
    }
  ]
};
