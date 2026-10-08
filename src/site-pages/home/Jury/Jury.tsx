


"use client";

import {
  useEffect,
  useRef,
} from "react";
import Image from "next/image";
import gsap from "gsap";
import styles from "./Jury.module.css";

type JuryMember = {
  id: string;
  name: string;
  role: "HEAD OF THE JURY" | "JURY MEMBER";
  country: string;
  flag: string;
  bio: string;
  image: string;
};

const juryMembers: JuryMember[] = [
  {
    id: "chairman",
    name: "Jasi, Al Awadi",
    role: "HEAD OF THE JURY",
    country: "United Arab Emirates",
    flag: "🇦🇪",
    bio: "A distinguished photography professional whose vision and experience contribute to shaping the artistic direction of the award.",
    image: "/images/42802708171.png",
  },
  {
    id: "member-01",
    name: "Ahmed Al Ansaari",
    role: "JURY MEMBER",
    country: "United Arab Emirates",
    flag: "🇦🇪",
    bio: "An accomplished visual storyteller with a distinctive perspective and extensive experience in photography.",
    image: "/images/75795587929.png",
  },
  {
    id: "member-02",
    name: "Mubarak Mahboob",
    role: "JURY MEMBER",
    country: "United Kingdom",
    flag: "🇬🇧",
    bio: "A creative voice in contemporary photography, bringing a unique perspective to the judging process.",
    image: "/images/91142006811.png",
  },
  {
    id: "member-03",
    name: "Mohamed Al Marzooqi",
    role: "JURY MEMBER",
    country: "France",
    flag: "🇫🇷",
    bio: "An internationally recognized photographer with a passion for visual narratives and artistic expression.",
    image: "/images/40762575626.png",
  },
  {
    id: "member-04",
    name: "Yazzen Omar",
    role: "JURY MEMBER",
    country: "Italy",
    flag: "🇮🇹",
    bio: "A visual artist and photographer whose work explores the relationship between people, places, and stories.",
    image: "/images/75795587929.png",
  },
];

function MemberData({
  member,
}: {
  member: JuryMember;
}) {
  return (
    <div className={styles.memberData}>
      <div className={styles.dataHeader}>
        <span className={styles.role}>
          {member.role}
        </span>

        <span className={styles.season}>
          SEASON 07
        </span>
      </div>

      <div className={styles.dataBody}>
        <h3>{member.name}</h3>

        <div className={styles.country}>
          <span className={styles.flag}>
            {member.flag}
          </span>

          <span>{member.country}</span>
        </div>

        <p>{member.bio}</p>
      </div>

      <div className={styles.dataAccent} />
    </div>
  );
}

function MemberPhoto({
  member,
}: {
  member: JuryMember;
}) {
  return (
    <div className={styles.memberPhoto}>
      <Image
        src={member.image}
        alt={member.name}
        fill
        sizes="210px"
        className={styles.photo}
      />
    </div>
  );
}

function Chairman() {
  const member = juryMembers[0];

  return (
    <div className={styles.chairman}>
      <MemberPhoto member={member} />

      <MemberData member={member} />
    </div>
  );
}

function JuryRow({
  members,
  reverse = false,
}: {
  members: JuryMember[];
  reverse?: boolean;
}) {
  return (
    <div
      className={`${styles.juryRow} ${
        reverse ? styles.reverse : ""
      }`}
    >
      {members.map((member) => (
        <div
          className={styles.memberPair}
          key={member.id}
        >
          {reverse ? (
            <>
              <MemberData member={member} />

              <MemberPhoto member={member} />
            </>
          ) : (
            <>
              <MemberPhoto member={member} />

              <MemberData member={member} />
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default function Jury() {
  const sectionRef = useRef<HTMLElement | null>(
    null
  );

  const headerRef = useRef<HTMLElement | null>(
    null
  );

  const compositionRef =
    useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const header = headerRef.current;
    const composition = compositionRef.current;

    if (
      !section ||
      !header ||
      !composition
    ) {
      return;
    }

    gsap.set(composition, {
      opacity: 0,
      scale: 0.7,
    });

    gsap.set(header, {
      opacity: 0,
      x: -100,
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          return;
        }

        const timeline = gsap.timeline();

        timeline
          .to(composition, {
            opacity: 1,
            scale: 1,
            duration: 1.5,
            ease: "power3.out",
          })
          .to(
            header,
            {
              opacity: 1,
              x: 0,
              duration: 0.9,
              ease: "power3.out",
            },
            "-=1.1"
          );

        observer.unobserve(section);
      },
      {
        threshold: 0.15,
      }
    );

    observer.observe(section);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className={styles.section}
      data-page-layer="background"
    >
      <div className={styles.noise} />

      <div className={styles.grid} />

      <div className={styles.glow} />

      <div className={styles.backgroundText}>
        JURY
      </div>

      <div
        className={styles.content}
        data-page-layer="content"
      >
        <div className={styles.juryLayout}>
          <header
            ref={headerRef}
            className={styles.header}
          >
            <div className={styles.eyebrow}>
              <span
                className={styles.eyebrowLine}
              />

              <span className="text-[#ee6c4d]">
                THE EYES BEHIND THE AWARD
              </span>
            </div>

            <h2 className="text-3xl font-semibold leading-[1.05] tracking-[-0.03em] text-white md:text-4xl lg:text-5xl">
              Members of the Jury
            </h2>

            <p className="max-w-sm text-xs leading-6 text-[#ffffff52] md:text-sm md:leading-7">
              Five distinguished voices shaping the
              vision behind Season 07.
            </p>
          </header>

          <div
            ref={compositionRef}
            className={styles.juryComposition}
          >
            <Chairman />

            <JuryRow
              members={juryMembers.slice(1, 3)}
            />

            <JuryRow
              members={juryMembers.slice(3, 5)}
              reverse
            />
          </div>
        </div>
      </div>
    </section>
  );
}