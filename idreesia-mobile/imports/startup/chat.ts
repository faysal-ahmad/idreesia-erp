// The public chat page (imports/ui/chat) talks to Rocket.Chat's Livechat
// visitor API directly - those endpoints need no login, the visitor token is
// the credential. Signed-in features still go through the ERP backend.

// Rocket.Chat of the current environment (app-environment.ts). Read it on
// every use: it changes when the app switches environment.
export { getChatUrl } from './app-environment';
