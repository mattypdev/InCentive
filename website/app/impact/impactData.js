export const MEDIA = [
  {
    id: 'ktvn',
    name: 'KTVN 2 News Nevada',
    outlet: 'KTVN 2 News Nevada',
    typeLabel: 'TV',
    thumb: '/ktvn2.png',
    thumbDark: false,
    type: 'video',
    src: 'https://cdn.field59.com/KTVN/1792543323-bc31a46bd94eb5fe60c6c9f967c9095c8d699d07_fl9-720p.mp4',
  },
  {
    id: 'kolo',
    name: 'KOLO 8 News Now',
    outlet: 'KOLO 8 News Now',
    typeLabel: 'TV',
    thumb: '/kolo8.png',
    thumbDark: false,
    type: 'video',
    src: '/incentive-financial.mp4',
  },
  {
    id: 'eip1',
    name: 'Education Innovators Podcast – Part 1',
    outlet: 'Education Innovators',
    typeLabel: 'Podcast · Part 1',
    thumb: '/eip-podcast.jpeg',
    thumbDark: true,
    type: 'iframe',
    src: 'https://www.youtube.com/embed/515elFbpgBM?start=123',
  },
  {
    id: 'eip2',
    name: 'Education Innovators Podcast – Part 2',
    outlet: 'Education Innovators',
    typeLabel: 'Podcast · Part 2',
    thumb: '/eip-podcast.jpeg',
    thumbDark: true,
    type: 'iframe',
    src: 'https://www.youtube.com/embed/-V3OUyKgSyw?start=604',
  },
]

// Sorted: dated newest first, undated last
export const ARTICLES = [
  {
    outlet: 'KOLO 8 News Now',
    logo: '/kolo8.png',
    image: '/kolo8-interview.jpg',
    title: 'Local teen creates financial literacy course for students',
    date: 'November 23, 2026',
    href: 'https://www.kolotv.com/2026/11/23/local-teen-create-financial-literacy-course-students/',
  },
  {
    outlet: 'This Is Reno',
    logo: '/this-is-reno.webp',
    image: '/davidson-academy.png',
    title: 'Taking the initiative to create incentive: Reno high school students launch a nation-wide financial literacy nonprofit',
    date: 'September 27, 2026',
    href: 'https://thisisreno.com/2026/09/students-launch-incentive-financial-literacy/',
  },
  {
    outlet: 'North Shore Weekly',
    logo: '/north-shore-weekly.png',
    image: '/northbrook-presentation.jpg',
    title: 'Former Northbrook student builds free financial literacy nonprofit',
    date: null,
    href: 'https://northshoreweekly.com/articles/former-northbrook-student-builds-free-financial-literacy-nonprofit-mwjdsu3c',
  },
  {
    outlet: 'SEE Change Magazine',
    logo: '/see-change.png',
    image: '/workshop-reno.png',
    title: 'Student-Led Initiative Makes Financial Education Accessible & Fun',
    date: null,
    href: 'https://www.seechangemagazine.com/tag/financial-education/',
  },
]

export const MARQUEE_OUTLETS = [
  { name: 'KTVN 2 News Nevada',          logo: '/ktvn2.png',             dark: false },
  { name: 'KOLO 8 News Now',             logo: '/kolo8.png',             dark: false },
  { name: 'This Is Reno',                logo: '/this-is-reno.webp',     dark: false },
  { name: 'SEE Change Magazine',         logo: '/see-change.png',        dark: false },
  { name: 'North Shore Weekly',          logo: '/north-shore-weekly.png',dark: false },
  { name: 'Education Innovators Podcast',logo: '/eip-podcast.jpeg',      dark: true  },
]
