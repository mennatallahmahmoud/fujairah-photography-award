export interface JuryMember {
  id: string;
  name: string;
  role: string;
  country: string;
  countryCode: string;
  bio: string[];
  image: string;
  featured?: boolean;
}

export const juryMembers: JuryMember[] = [
  {
    id: "01",
    name: "Jasim Al Awadi",
    role: "Head of the Jury",
    country: "United Arab Emirates",
    countryCode: "/images/uae-flag.svg",
    image: "/images/jasim.png",
    featured: true,
    bio: [
      "An artist from the UAE and has served as the chairman of the Emirates Photography Society. He is the founder of the Emirates Photography Club and has won numerous awards in photography competitions.",
      "In 2010, he received the appreciation award in the field of fine arts from the President of the UAE.",
    ],
  },

  {
    id: "02",
    name: "Ahmed Al Ansaari",
    role: "Jury Member",
    country: "United Arab Emirates",
    countryCode: "/images/uae-flag.svg",
    image: "/images/ahmedalansaari.png",
    bio: [
      "A professional in portrait photography, sports photography, and photography, he has showcased his work in numerous art exhibitions.",
      "He is a member of the Board of Directors of the Emirates Photography Society, a member of the Arab Photographers Union, and a recognized artist at the Fujairah Fine Arts Academy.",
    ],
  },

  {
    id: "03",
    name: "Mubarak Mahboob",
    role: "Jury Member",
    country: "United Arab Emirates",
    countryCode: "/images/uae-flag.svg",
    image: "/images/mubarak.png",
    bio: [
      "A certified photography trainer, he is an educational content creator specializing in portrait and heritage photography.",
      "He has participated in numerous exhibitions and events locally and internationally. He is a former member of the executive committee of the Fujairah Fine Arts Academy and a member of the Fujairah Photography Team.",
    ],
  },

  {
    id: "04",
    name: "Mohamed Al Marzooqi",
    role: "Jury Member",
    country: "United Arab Emirates",
    countryCode: "/images/uae-flag.svg",
    image: "/images/mohamed.png",
    bio: [
      "An expert in visual arts, specializing in fine art, photography, and Arabic calligraphy. He is a founding member and former board member of the Emirates Photography Society. Throughout his career, he has held over 40 art exhibitions and has received numerous awards and accolades in the field of photography.",
      "He has also served as a judge, overseeing several prestigious visual arts competitions both locally and internationally.",
    ],
  },

  {
    id: "05",
    name: "Yazzen Omar",
    role: "Jury Member",
    country: "Australia",
    countryCode: "/images/australia-flag.svg",
    image: "/images/yazzen.png",
    bio: [
      "A renowned photographer with over 15 years of experience and has gained international recognition, including prestigious awards from Wedding & Portrait Photographers International and Wedding Photographers Europe.",
      "His expertise in wedding and portrait photography has established him as a highly regarded figure in the industry.",
    ],
  },
];