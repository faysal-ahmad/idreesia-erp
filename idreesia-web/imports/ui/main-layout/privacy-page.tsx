import React, { useEffect } from 'react';
import { Typography } from 'antd';

const { Title, Paragraph, Text } = Typography;

const ContactEmail = 'support@idreesia.org';
const EffectiveDate = '12 December 2026';

const ContactLink = () => <a href={`mailto:${ContactEmail}`}>{ContactEmail}</a>;

// The ERP's main.html has no viewport tag, so phone browsers lay pages out at desktop
// width. This page is opened from the store listings, often on a phone, so it adds one
// while it is shown, without changing the rest of the ERP.
const useMobileViewport = () => {
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'viewport';
    meta.content = 'width=device-width, initial-scale=1';
    document.head.appendChild(meta);
    return () => {
      meta.remove();
    };
  }, []);
};

// Public privacy policy (no login required), linked from the Google Play and App Store
// listings. Routed ahead of the auth check in app.tsx, like the attendance kiosk.
export const PrivacyPage = () => {
  useMobileViewport();
  return (
    <div className="privacy-page">
      <article className="privacy-page-content">
        <Title level={1}>Privacy Policy</Title>
        <Text type="secondary">Effective date: {EffectiveDate}</Text>

        <Paragraph className="privacy-page-intro">
          This policy explains what information the Eastern Breeze ERP web application
          (idreesia.app) and the Eastern Breeze ERP mobile app for Android and iOS (together,
          &ldquo;the app&rdquo;) collect, how it is used, and the choices you have. The app is
          operated by Idreesia (&ldquo;we&rdquo;, &ldquo;us&rdquo;).
        </Paragraph>
        <Paragraph>
          The app is an internal tool for the employees and members of the organisation. It is
          not offered to the general public: only people who belong to the organisation can use
          it, and what each person can see and do is set by the organisation&rsquo;s
          administrators.
        </Paragraph>

        <Title level={2}>Information we collect</Title>
        <Paragraph>
          <Text strong>Account information.</Text> Your name and email address when an
          administrator creates your account or when you register as an employee or member, your
          password (stored only in hashed form), and your sign-in history.
        </Paragraph>
        <Paragraph>
          <Text strong>Organisational records.</Text> Information the organisation holds about you
          as an employee or member, such as contact details, photographs, duties, attendance, and
          employment records. Most of this is entered by authorised administrators as part of
          the organisation&rsquo;s own record keeping, rather than collected from your device.
        </Paragraph>
        <Paragraph>
          <Text strong>Content you create.</Text> Messages, voice notes, photos, files, poll votes,
          meeting details, tasks and documents you add in workspaces and chat.
        </Paragraph>
        <Paragraph>
          <Text strong>Camera and microphone.</Text> Used only when you take a photo, record a voice
          note or join a video call. Photos and recordings are uploaded only when you choose to
          send or save them.
        </Paragraph>
        <Paragraph>
          <Text strong>Location.</Text> Your precise location is read only while you use the app,
          when you mark your own attendance (it is stored with the attendance record and checked
          against the location of the gathering) or when you set a location to where you are. The
          app does not track your location in the background.
        </Paragraph>
        <Paragraph>
          <Text strong>Face images at attendance kiosks.</Text> Attendance kiosks take a photo of
          the person in front of the camera and compare it with stored photos to find their
          record. The kiosk photo is used only for that comparison.
        </Paragraph>
        <Paragraph>
          <Text strong>Technical information.</Text> Server logs and performance data, such as IP
          address, device and browser type, and error reports, used to keep the app secure and
          working.
        </Paragraph>

        <Title level={2}>How we use information</Title>
        <ul>
          <li>To provide the app&rsquo;s features: workspaces, chat, meetings, attendance, HR, stores and purchasing.</li>
          <li>To manage the duties, attendance and records of the organisation&rsquo;s employees and members.</li>
          <li>To send account emails, such as setting or resetting your password.</li>
          <li>To keep the app secure, prevent misuse, and fix problems.</li>
        </ul>
        <Paragraph>
          We do not sell your information, use it for advertising, or track you across other apps
          or websites.
        </Paragraph>

        <Title level={2}>Who can see your information</Title>
        <Paragraph>
          Only employees and members of the organisation can use the app, and access inside it
          is controlled by permissions. Other users see your information only where their role
          requires it, for example members of the same workspace, or administrators responsible
          for duties or HR. Your information is not visible to the public.
        </Paragraph>
        <Paragraph>
          We use service providers to run the app on our behalf, and they process information
          only for that purpose: cloud hosting, database and file storage, email delivery,
          performance monitoring, and AI models used by some administrative features. Chat and
          video calls run on servers we operate. We may also disclose information when required
          by law.
        </Paragraph>

        <Title level={2}>Storage and security</Title>
        <Paragraph>
          Information is stored on cloud servers and is encrypted in transit (HTTPS). Access is
          limited to authorised people. No system is completely secure, but we take reasonable
          steps to protect your information.
        </Paragraph>

        <Title level={2}>How long we keep information</Title>
        <Paragraph>
          We keep information for as long as you are an employee or member, or as needed for the
          organisation&rsquo;s records, and delete or anonymise it when it is no longer needed,
          unless the law requires us to keep it longer.
        </Paragraph>

        <Title level={2}>Your choices and rights</Title>
        <ul>
          <li>You can turn off camera, microphone and location access at any time in your device settings. The related features will then not work.</li>
          <li>You can ask to see, correct or delete your information, or to delete your account, by emailing <ContactLink />. We will respond within 30 days.</li>
        </ul>
        <Paragraph>
          Deleting your account removes your access to the app and the account data tied to it.
          Records the organisation needs to keep about its employees and members, such as
          employment or attendance records, may be kept where required for its operations or by
          law.
        </Paragraph>

        <Title level={2}>Children</Title>
        <Paragraph>
          The app is for the organisation&rsquo;s employees and members and is not intended for
          children under 13. We do not knowingly collect their information through the app.
        </Paragraph>

        <Title level={2}>Changes to this policy</Title>
        <Paragraph>
          We may update this policy. The new version will be posted on this page with a new
          effective date.
        </Paragraph>

        <Title level={2}>Contact us</Title>
        <Paragraph>
          Questions about this policy or your information: <ContactLink />.
        </Paragraph>
      </article>
    </div>
  );
};
