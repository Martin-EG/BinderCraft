import type { LegalMessages } from '../types/legal';

export const legalEn: LegalMessages = {
  acceptance:
    'By creating an account you accept the terms. The privacy notice says what we keep.',
  contactEmail: 'Write to us:',
  contactMissing: 'The support email has not been published yet.',
  contactTitle: 'Contact',
  links: { privacy: 'Privacy', terms: 'Terms', support: 'Help' },
  navigation: 'Privacy, terms and help',
  operator: (name) => `Responsible for this site and your data: ${name}`,
  updated: (date) => `Last updated: ${date}`,
  documents: {
    privacy: {
      title: 'Privacy notice',
      intro:
        'This notice says what BinderCraft stores, who receives it and how to delete it.',
      sections: [
        {
          title: 'What we store',
          items: [
            'Your account: email address, password (the sign-in service keeps only a scrambled form of it), language and the invitation code you used.',
            'Your content: binders, pages, cards, card photos, images, text and designs that you save.',
            'Sharing: whether each share link is on, a fingerprint of the link and a count of recent views. We do not record who the visitors are.',
            'Invitations: codes you create and how many times each was used.',
            'Reports about a shared binder: the reason, the details written by the person who reports, the link and the date.',
            'Decisions about reported links: what was decided, the identifier of the binder, the identifier of the administrator account that decided, the number of reports closed and the date.',
            'Technical data: the space you use, a count of recent changes, and the IP address, browser and time of requests in the records of the sign-in service and our hosting.',
            'To stop abuse, our server counts the requests of each IP address to shared binders and the waitlist, one minute at a time. The count stays in its memory and is not written to the database or to logs.',
          ],
        },
        {
          title: 'Beta waitlist',
          paragraphs: [
            'If you join the waitlist, we keep your email, the language of the page, the day you joined and which version of the consent text you accepted. We use them only to send you emails about the BinderCraft beta.',
            'The list is in our database at Supabase, and no page of this site shows it. We keep your email until you remove it with the form at the end of this page, which does not change a BinderCraft account.',
          ],
        },
        {
          title: 'Photos and images',
          paragraphs: [
            'Images stay private in your account unless you share the binder that shows them. Before an image is uploaded, your browser removes hidden data such as the place where a photo was taken. Our server then checks each file and removes that data again before storing it. Images uploaded before December 28, 2026 may still contain it in the original file, which only you and the operator can reach.',
            'Anything visible in a picture stays in it. Do not upload documents or pictures of people who have not agreed.',
          ],
        },
        {
          title: 'What we use it for',
          paragraphs: [
            'To run the app: sign you in, save and show your binders, send account emails, apply account limits, prevent abuse and review reports.',
            'There are no ads and no usage analytics, and we do not sell your data. Our account emails do not track whether you open them or click.',
          ],
        },
        {
          title: 'Who receives your data',
          items: [
            'Supabase: database, sign-in and file storage.',
            'Vercel: hosts the site and receives the requests your browser makes to it.',
            'Resend: sends the confirmation and password emails, so it receives your email address and the message.',
            'GitHub: runs the daily backup, so its servers read the data while they encrypt it.',
            'Backblaze: stores the encrypted backups and does not have the key to read the database or the images.',
            'TCGdex: the card catalog. Your browser asks it directly for searches, card data, prices and card pictures, so it receives your IP address and what you search for. This also happens to visitors of a shared binder with catalog cards.',
            'People with your share link, as explained below.',
            'The operator of BinderCraft, who can reach stored data to run the service, help you and review reports.',
            'Authorities, when the law requires it.',
          ],
          paragraphs: [
            'These providers may process data outside your country, including in the United States.',
          ],
        },
        {
          title: 'Shared binders',
          paragraphs: [
            'A binder is private until you create a link. Anyone with the link can see its name, cover, pages, cards with their details, your card photos as cropped, and your designs, including parts cropped out of the pockets. They cannot see your email, original files or other binders.',
            'You can turn the link off. Pages that are already open can show pictures for up to 10 more minutes, and copies or screenshots that visitors made cannot be recalled.',
          ],
        },
        {
          title: 'Cookies and browser storage',
          items: [
            'Cookies that keep you signed in.',
            'A cookie that remembers the language you choose, for one year.',
            'A cookie that lets your browser load the pictures of a shared binder you open.',
            'Your light or dark theme, saved in your browser.',
            'Binders that early versions saved only in your browser stay there until you clear its data.',
          ],
          paragraphs: ['None of them is used for advertising or analytics.'],
        },
        {
          title: 'AI image tools',
          paragraphs: [
            'BinderCraft can write a prompt for an image tool, but sends nothing to it. The tool you choose receives what you paste and attach, under its own terms.',
          ],
        },
        {
          title: 'How long we keep it',
          paragraphs: [
            'Your content stays until you delete it or your account. Some files of deleted content can remain until you delete the account. Reports stay until the binder is deleted. The record of decisions about reported links has no fixed end, and stays after the binder or the account is deleted.',
            'Records of requests are kept for about 1 hour by our hosting (Vercel) and 1 day by the database and sign-in service (Supabase). The emails we send and their records stay at Resend for 30 days.',
            'Every day we keep an encrypted backup of the database and the images in separate storage. We use it only to recover the service.',
            'Each backup is deleted about 30 days after it is made. If new backups fail, we keep the last complete one until there is another. So what you delete can stay in backups for about 30 days, and can come back for a while if we restore one.',
            'The list of files in each backup is not encrypted: it holds internal identifiers and file types, with no names, email addresses or images.',
            'The sign-in service can also keep a history of account activity in our database, with no fixed end. Providers may keep their own security copies longer, under their policies.',
          ],
        },
        {
          title: 'How to delete your account',
          items: [
            'Sign in and open “Account” from your binders.',
            'Choose “Delete account” and enter your password.',
          ],
          paragraphs: [
            'Deletion is immediate and cannot be undone, although backups keep the data until they expire. It removes your account, binders, cards, photos, designs, share links, invitation codes and the reports about your binders. The record of decisions about reported links stays. Accounts created with your codes stay. Download the designs you want to keep first.',
            'If you cannot sign in, write to us from the email address of your account and ask us to delete it. We then write to that address and delete nothing until you answer.',
          ],
        },
        {
          title: 'Your choices',
          paragraphs: [
            'You can ask to see, correct or delete your data, or object to its use. Write to us. Before we act, we write to the address of your account and wait for your answer.',
            'We will change the date of this notice when we change it.',
          ],
        },
      ],
    },
    terms: {
      title: 'Terms of use',
      intro: 'These terms apply when you use BinderCraft or open a shared binder.',
      sections: [
        {
          title: 'The service',
          paragraphs: [
            'BinderCraft helps you plan and design trading card binders. It is in an early stage: it is offered as it is, can fail, change or stop, and asks for no payment today. Keep your own copies of what matters to you.',
          ],
        },
        {
          title: 'Your account',
          paragraphs: [
            'You need an invitation code. Keep your password private and use your own email address. Each account has limits on space, binders and cards.',
          ],
        },
        {
          title: 'Your content',
          paragraphs: [
            'What you upload and create stays yours. You allow us to store it, process it and show it, only as needed to run the service, including to people you give a share link.',
            'Upload only what you have the right to use. Do not upload illegal or offensive content, or personal information of others without their permission.',
          ],
        },
        {
          title: 'Reports and removal',
          paragraphs: [
            'Anyone who sees a shared binder can report it. We may block a share link, or remove content or an account that breaks these terms or the law.',
          ],
        },
        {
          title: 'Cards, prices and printing',
          items: [
            'BinderCraft is not affiliated with Nintendo, The Pokémon Company or any card publisher. Card names and pictures belong to their owners.',
            'Catalog data and prices come from TCGdex, can be wrong or old, and are not an appraisal.',
            'Pocket sizes for printing are estimates. Print a test page before using good paper.',
          ],
        },
        {
          title: 'Responsibility',
          paragraphs: [
            'As far as the law allows, we do not answer for lost data, printing materials or other indirect damage from using the service. Nothing here removes rights that the law gives you.',
          ],
        },
        {
          title: 'Ending and changes',
          paragraphs: [
            'You can delete your account at any time. We may change these terms and will change their date when we do. If you do not agree, stop using the service.',
          ],
        },
      ],
    },
    support: {
      title: 'Help and support',
      intro: 'Answers to common questions, and how to reach us.',
      sections: [
        {
          title: 'I forgot my password',
          paragraphs: [
            'On the sign-in page, choose “Forgot your password?”. Open the link in the same browser.',
          ],
        },
        {
          title: 'I want to delete my account',
          paragraphs: [
            'Open “Account” from your binders and choose “Delete account”. If you cannot sign in, write to us from the email address of your account.',
          ],
        },
        {
          title: 'A shared binder shows something it should not',
          paragraphs: [
            'Use “Report binder” on the shared page. You do not need an account.',
          ],
        },
        {
          title: 'Something does not work',
          paragraphs: [
            'Write to us with what you did, what you saw, your device and your browser. Never send your password.',
          ],
        },
      ],
    },
  },
};
