import { useDiscussionContext } from './discussion-context';

/**
 * Starts joining the discussion's video call by opening the screen before it
 * (see video-call-popup.tsx). `join` is undefined for people who can't post,
 * since they can't join calls. `enabled` is false while video calls are
 * switched off on the server: the options are then shown disabled.
 */
export const useJoinVideoCall = () => {
  const { canPost, videoCallsEnabled, setVideoCallOpen } = useDiscussionContext();
  return {
    join: canPost ? () => setVideoCallOpen(true) : undefined,
    enabled: videoCallsEnabled,
  };
};
