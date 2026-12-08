import {betterAuth} from 'better-auth';
import {twoFactor} from 'better-auth/plugins';
import {pool} from './db';
export const auth=betterAuth({database:pool,baseURL:process.env.BETTER_AUTH_URL,secret:process.env.BETTER_AUTH_SECRET,appName:'CF. The Living Archive',emailAndPassword:{enabled:true,disableSignUp:true,requireEmailVerification:true},session:{expiresIn:86400},rateLimit:{enabled:true,storage:'database'},plugins:[twoFactor({issuer:'CF. The Living Archive'})],logger:{disabled:true}});
