import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV ,
  port: Number(process.env.PORT ),
  mongoUri: process.env.MONGO_URI,
  jwtSecret: process.env.JWT_SECRET ,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ,
  clientUrl: process.env.CLIENT_URL ,
  smtpHost: process.env.SMTP_HOST ,
  smtpPort: Number(process.env.SMTP_PORT ),
  smtpUser: process.env.SMTP_USER,
  smtpPass: process.env.SMTP_PASS,
  emailFrom: process.env.EMAIL_FROM
};

export default env;


