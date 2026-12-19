import { BookData, MemoryChapter } from '../types/memory';

const TOTAL_CHAPTERS = 33;
const VISIBLE_CHAPTERS = 32;

const initialFilledMemories: MemoryChapter[] = [
  {
    id: 'mem-a',
    memoryCode: 'Memory A',
    pdfPage: '1',
    pdfNote: 'First meeting / school introduction',
    title: 'First Meeting',
    dateSort: '2019-10-25',
    dateLabel: '25th October 2019',
    dateStatus: 'exact',
    story: [
      'Before this day, you and I were complete strangers. I did not know you, and I had no idea that you would slowly become part of so many moments I still hold close.',
      'During a school assembly, our new Principal introduced you as our new Physical Education Teacher. I stood at the back, quietly watching you for the very first time.',
      'Looking back now, it feels strange and warm to think that our whole journey began in such a simple moment—with me simply observing you from the back of the assembly, quietly curious and full of questions.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'I did not know you at all yet—I was simply watching from the back as the Principal introduced you, wondering who you were. Looking back, I realize that quiet assembly was the first page of a journey I could never have imagined.',
    closingNote:
      'Every meaningful story has to begin somewhere. Ours began the day we were strangers.',
    authorNote:
      'Note for editing: You mentioned the original memory includes your questions and the Principal’s exact introduction. Add those exact lines whenever you are ready.',
    media: [],
    isFilled: true,
    bookplateTint: 'beige'
  },
  {
    id: 'mem-b',
    memoryCode: 'Memory B',
    pdfPage: '2',
    pdfNote: 'RS Clinic incident',
    title: 'RS Clinic',
    dateSort: '2020-02-01',
    dateLabel: 'Late January – February 2020',
    dateStatus: 'approximate',
    story: [
      'A senior girl fainted at school. With the help of our Hindi teacher and you, we took her to RS Clinic so she could be looked after.',
      'My friend Raji and I came along with you to help. While we waited at the clinic, you were quietly watching the movie "Entha Manchivadavuraa" on your phone.',
      'Raji and I stood nearby and quietly gossiped between ourselves about what you were watching, amused by that small, ordinary moment during a stressful afternoon.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'It was one of the earliest times I was around you outside the usual school routine. Even though we were still distant, that quiet clinic memory stayed with me—simple, real, and strangely funny to remember.',
    closingNote:
      'I still smile remembering you watching "Entha Manchivadavuraa" while Raji and I whispered about it.',
    authorNote: 'Date is approximate (between late January and February 2020). Edit anytime if you remember the exact day.',
    media: [],
    isFilled: true,
    bookplateTint: 'lavender'
  },
  {
    id: 'mem-c',
    memoryCode: 'Memory C',
    pdfPage: '3',
    pdfNote: 'Hindi teacher and the misunderstanding',
    title: 'The Misunderstanding',
    dateSort: '2020-02-07',
    dateLabel: '7th February 2020 (Friday)',
    dateStatus: 'exact',
    story: [
      'Four of us were discussing an issue involving Sneha and your interference. Somehow, the situation turned into a misunderstanding.',
      'Our Hindi teacher became angry and punished us. Because of what happened that day, we started feeling angry towards you.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'At that time, I felt upset and frustrated because of the punishment and the misunderstanding. I carried that anger towards you for a while without knowing how differently I would come to see you later.',
    closingNote:
      'Even the honest story of a good bond has moments of anger and confusion. I did not want to leave this day out.',
    media: [],
    isFilled: true,
    bookplateTint: 'rose'
  },
  {
    id: 'mem-d',
    memoryCode: 'Memory D',
    pdfPage: '4',
    pdfNote: 'Kabaddi practice',
    title: 'Kabaddi Practice',
    dateSort: '2020-03-15',
    dateLabel: 'Around March 2020',
    dateStatus: 'approximate',
    story: [
      'Even though we were still upset with you after the previous misunderstanding, you took us out for games.',
      'We were beginners, just starting to learn Kabaddi. While showing us how to play, you demonstrated chain formation.',
      'Because I had a little idea about how it worked, you held my hand and demonstrated the technique with me. Without either of us realizing it, that small moment began to soften how I felt.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'My anger had not completely vanished right away, yet that moment became the very first step towards a positive change in the way I felt about you.',
    closingNote:
      'Sometimes a single gentle moment can quietly undo days of distance.',
    authorNote: 'Exact date is unknown (around March 2020). Keep editable when confirmed.',
    media: [],
    isFilled: true,
    bookplateTint: 'beige'
  },
  {
    id: 'mem-e',
    memoryCode: 'Memory E',
    pdfPage: '',
    pdfNote: 'To be confirmed',
    title: 'First Ride Home',
    dateSort: '2020-11-07',
    dateLabel: '7th November 2020',
    dateStatus: 'exact',
    story: [
      'I was waiting outside college, expecting my father to come and pick me up.',
      'Suddenly, you arrived on your bike and asked whether I was going home. You invited me to come with you.',
      'I was genuinely surprised and did not know how to react at first. After hesitating for a moment, I finally got on the bike with you.',
      'Before we left, I noticed a little jealousy in one of my friend’s eyes, and honestly, I found it quite funny.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'I was caught completely off guard—surprised, unsure how to respond, and quietly so happy. It turned an ordinary wait outside college into an unexpectedly joyful memory.',
    closingNote:
      'An unexpected ride home that I still look back on with a smile.',
    authorNote: 'Exact words spoken outside college can be added whenever you recall them.',
    media: [],
    isFilled: true,
    bookplateTint: 'blush'
  },
  {
    id: 'mem-f',
    memoryCode: 'Memory F',
    pdfPage: '15',
    pdfNote: 'First Facebook birthday wish',
    title: 'First Facebook Birthday Wish',
    dateSort: '2021-02-12',
    dateLabel: '12th February 2021',
    dateStatus: 'exact',
    story: [
      'This was the very first time I reached out to you directly on social media—to wish you on your birthday.',
      'At 8:10 AM, I sent my wish, addressing you respectfully as Sir. A little over an hour later, at 9:39 AM, you replied with a simple "Thank you".',
      'It was only two short messages, yet for me it felt like a meaningful step because it was our first direct contact online.'
    ],
    conversationStyle: 'messenger',
    conversationTitle: 'Facebook Messenger',
    conversationDateHeader: '12 February 2021',
    conversationIsSummary: false,
    conversations: [
      {
        id: 'msg-f-1',
        sender: 'me',
        text: 'Happy Birthday Sir',
        timestamp: '8:10 AM'
      },
      {
        id: 'msg-f-2',
        sender: 'you',
        text: 'Thank you',
        timestamp: '9:39 AM'
      }
    ],
    feelings:
      'I felt genuinely happy seeing your reply, though I still carried some fear and hesitation inside because I addressed you as Sir and wasn’t sure how to talk freely yet.',
    closingNote:
      'Two simple lines—still preserved just as they were sent.',
    media: [],
    isFilled: true,
    bookplateTint: 'lavender'
  },
  {
    id: 'mem-g',
    memoryCode: 'Memory G',
    pdfPage: '',
    pdfNote: 'To be confirmed',
    title: 'Birthday Wish Just Before Midnight',
    dateSort: '2021-04-20',
    dateLabel: '20th–21st April 2021',
    dateStatus: 'exact',
    story: [
      '21st April was my 14th birthday, and it also fell on Sri Rama Navami. On the evening of 20th April, I returned home from the hostel.',
      'We were chatting normally that night. Then, at 11:58 PM, you sent a message saying you wanted to tell me something. When I replied, I watched you typing for nearly two whole minutes.',
      'Just before the clock struck midnight, your wish arrived—calling me "Maa" with cake symbols. It was the first time anyone had ever wished me right at midnight.',
      'The next day, a devotional bhajan programme was organised in our village. I met you there and gave you a chocolate and a pink Barbie-coloured keychain. It was the first time we spoke directly face to face in that way. Back then, I did not know how complicated the situation would eventually become.'
    ],
    conversationStyle: 'messenger',
    conversationTitle: 'Midnight Chat',
    conversationDateHeader: '20 April 2021 · Night',
    conversationIsSummary: false,
    conversations: [
      {
        id: 'msg-g-1',
        sender: 'you',
        text: 'I want to tell you something.',
        timestamp: '11:58 PM'
      },
      {
        id: 'msg-g-2',
        sender: 'me',
        text: 'Yes, tell me, Sir.',
        timestamp: '11:58 PM'
      },
      {
        id: 'msg-g-note',
        sender: 'note',
        text: 'You typed for nearly two minutes...'
      },
      {
        id: 'msg-g-3',
        sender: 'you',
        text: 'Happy Birthday, Maa! 🎂',
        timestamp: 'Just before 12:00 AM'
      }
    ],
    feelings:
      'I felt unbelievably happy. Being wished right before midnight for the very first time made my 14th birthday feel unforgettable—and giving you that chocolate and pink keychain the next day felt innocent, warm, and deeply special.',
    closingNote:
      'Two minutes of typing that became a memory I still cherish years later.',
    authorNote: 'Confirm the exact number/style of cake emojis or timestamps if you have the original screenshot.',
    media: [],
    isFilled: true,
    bookplateTint: 'blush'
  },
  {
    id: 'mem-i',
    memoryCode: 'Memory I',
    pdfPage: '28',
    pdfNote: 'Last day of 10th grade / library interaction',
    title: 'Last Day of 10th Grade',
    dateSort: '2021-04-28',
    dateLabel: 'Around April 2021',
    dateStatus: 'approximate',
    story: [
      'On the last day of our 10th-grade classes, the hostel students were getting ready to return home.',
      'My friend spoke with you inside the library room. You were standing opposite her, and she gave you a pink-coloured keychain. Several people nearby watched the whole interaction.',
      'Later on, hostel girls and classmates began talking and discussing the two of you.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'I felt angry and hurt watching it unfold and hearing everyone talk afterwards—even though a part of me understood that different people can hold different special places in one another’s lives. This memory also reminds me why I never want to judge you simply through other people’s whispers and rumours.',
    closingNote:
      'Connected closely with my personal message to you below about trust and not letting other people decide how I see you.',
    authorNote: 'Date is approximate (around April 2021). Adjust the exact date anytime so it sits in its exact place relative to Memory G.',
    media: [],
    isFilled: true,
    bookplateTint: 'rose'
  },
  {
    id: 'mem-j',
    memoryCode: 'Memory J',
    pdfPage: '',
    pdfNote: 'To be confirmed',
    title: 'Ethics and Human Values Examination',
    dateSort: '2021-12-01',
    dateLabel: 'Date not yet confirmed',
    dateStatus: 'unconfirmed',
    story: [
      'You were invigilating our first-year Intermediate classroom during the Ethics and Human Values examination.',
      'During the exam, some students caused disturbances, so you collected their papers a little before the scheduled time.',
      'Afterwards, students talked about the incident and spread rumours about you back in the hostel.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'When I heard their conversation in the hostel, I felt angry—not at you, but because my opinion of you had already begun changing positively, and it bothered me to hear people speak unfairly about you.',
    closingNote:
      'When you start truly knowing someone, rumours stop sounding convincing.',
    authorNote: 'PDF page reference and exact exam date are still to be confirmed. Both remain editable.',
    media: [],
    isFilled: true,
    bookplateTint: 'lavender'
  },
  {
    id: 'mem-h',
    memoryCode: 'Memory H',
    pdfPage: '19',
    pdfNote: 'Cake-sharing memory',
    title: 'The Cake-Sharing Moment',
    dateSort: '2022-03-08',
    dateLabel: 'Tuesday, 8th March 2022',
    dateStatus: 'verify',
    story: [
      'You came to college wearing a colourful outfit that day.',
      'I offered you a piece of cake. Instead of simply taking it for yourself, you carefully divided it into two halves and shared one half back with me.'
    ],
    conversations: [],
    conversationIsSummary: true,
    feelings:
      'I was genuinely shocked, surprised, and extremely happy. Such a small, thoughtful gesture—simply dividing a piece of cake in two—turned into one of my sweetest memories with you.',
    closingNote:
      'It was never just a piece of cake; it was the way you chose to share it with me.',
    authorNote: 'Currently recorded as Tuesday, 8th March 2022—please verify if necessary before treating as final.',
    media: [],
    isFilled: true,
    bookplateTint: 'blush'
  }
];

function createEmptySlots(existingCount: number, targetTotal: number): MemoryChapter[] {
  const slots: MemoryChapter[] = [];
  const tints: Array<'rose' | 'beige' | 'lavender' | 'blush'> = ['beige', 'lavender', 'blush', 'rose'];

  for (let i = existingCount; i < targetTotal; i++) {
    const slotNum = i + 1;
    slots.push({
      id: `slot-${String(slotNum).padStart(2, '0')}`,
      pdfPage: '',
      pdfNote: '',
      title: '',
      dateSort: '',
      dateLabel: 'Date to be added',
      dateStatus: 'unassigned',
      story: [],
      conversations: [],
      feelings: '',
      closingNote: '',
      authorNote: 'This chapter is waiting for your memory. Open Edit Book to write the title, date, story, dialogue, and attach photos or videos from your PDF.',
      media: [],
      isFilled: false,
      bookplateTint: tints[i % tints.length]
    });
  }
  return slots;
}

export const INITIAL_BOOK_DATA: BookData = {
  version: 1,
  title: 'A Journey of Two Souls',
  subtitle: 'From Strangers to My Last 7 Minutes Priority',
  centralIdea:
    'A journey that began when we were strangers, preserved through little moments, unexpected conversations, misunderstandings, happiness, and memories that I never want to forget.',
  totalTargetChapters: TOTAL_CHAPTERS,
  birthday: {
    eyebrow: 'Happy 33rd Birthday, Anna',
    heading: 'To you, on your 33rd birthday',
    greetingLine: 'Wishing you warmth, peace, and every quiet happiness your heart deserves.',
    paragraphs: [
      'We did not begin as childhood friends or grow up knowing each other. We began as complete strangers—two separate paths crossing on an ordinary school day.',
      'Yet somehow, through small gestures, unexpected conversations, laughter, misunderstandings, and honest moments, you became someone whose presence and memories matter deeply to me.',
      'This little book is my birthday gift to you for your 33rd year—33 memories preserved the way I lived them, with 32 open pages here and 1 kept safely in your private folder.'
    ],
    wishLine: 'Make a wish, Anna — and thank you for being part of my story.'
  },
  memories: [...initialFilledMemories, ...createEmptySlots(initialFilledMemories.length, VISIBLE_CHAPTERS)],
  specialMessage: {
    heading: 'What I Truly Want You to Understand',
    subtitle: 'About trust, honesty, misunderstandings, and how I choose to see you',
    paragraphs: [
      'You often tell me not to trust you. You tell me not to keep expectations from you. Sometimes, you even say that you may not always tell me the truth.',
      'I have heard you say those things. Still, I want you to know something clearly: I do not want to judge you based on rumours.',
      'Even when other people misunderstand you, talk behind your back, or carry their own versions of a story, I want to understand situations myself. I would rather listen, observe, and know the truth directly from you than let someone else’s voice shape what I think of you.',
      'I do not want other people’s opinions to decide how I see you. Our bond may have its confusing and difficult moments, and I know neither of us is perfect—yet the way I see you will always come from my own heart and my own experiences with you.'
    ],
    handwrittenLine: 'I will never let someone else’s version of you speak louder than what I know myself.'
  },
  finalLetter: {
    salutation: 'Dear Anna,',
    dateLine: 'Waiting to be written',
    body: '',
    signOff: 'With all my heart,',
    signature: '',
    isWritten: false
  },
  unmappedPdfRefs: [
    { pdfPage: '1', note: 'First meeting / school introduction', assignedMemoryId: 'mem-a' },
    { pdfPage: '2', note: 'RS Clinic incident', assignedMemoryId: 'mem-b' },
    { pdfPage: '3', note: 'Hindi teacher and the misunderstanding', assignedMemoryId: 'mem-c' },
    { pdfPage: '4', note: 'Kabaddi practice', assignedMemoryId: 'mem-d' },
    { pdfPage: '5', note: 'Corridor conversation — awaiting your story explanation' },
    { pdfPage: '15', note: 'First Facebook birthday wish', assignedMemoryId: 'mem-f' },
    { pdfPage: '19', note: 'Cake-sharing memory', assignedMemoryId: 'mem-h' },
    { pdfPage: '28', note: 'Last day of 10th grade / library interaction', assignedMemoryId: 'mem-i' }
  ],
  lastUpdated: '2026-01-01T00:00:00.000Z'
};
