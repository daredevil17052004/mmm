import { Amplify } from 'aws-amplify';
import type { ResourcesConfig } from 'aws-amplify';
import { fetchAuthSession } from 'aws-amplify/auth';

const USER_POOL_ID = process.env.NEXT_PUBLIC_COGNITO_USER_POOL_ID!;
const USER_POOL_CLIENT_ID = process.env.NEXT_PUBLIC_COGNITO_CLIENT_ID!;
const PUBLIC_COGNITO_DOMAIN = process.env.NEXT_PUBLIC_COGNITO_DOMAIN!

const amplifyConfig: ResourcesConfig = {
  Auth: {
    Cognito: {
      userPoolId: USER_POOL_ID,
      userPoolClientId: USER_POOL_CLIENT_ID,
      loginWith: {
        oauth: {
          domain: PUBLIC_COGNITO_DOMAIN,
          scopes: ['openid', 'email', 'profile'],
          redirectSignIn: [
            'http://localhost:3000/auth/callback',
            'https://app.creo-prod.onesol.in/auth/callback',
          ],
          redirectSignOut: [
            'http://localhost:3000',
            'https://app.creo-prod.onesol.in',
          ],
          responseType: 'code',
        },
      },
    },
  },
};

export { fetchAuthSession, Amplify, amplifyConfig };