import Image from "next/image";

// File logonya putih. Di mode terang warnanya dibalik jadi hitam.
const tone = "invert dark:invert-0";

export function Logo() {
  return (
    <Image
      src="/logo.png"
      alt="PB New Era Badminton Community"
      width={720}
      height={546}
      sizes="240px"
      preload
      className={`mx-auto h-auto w-60 ${tone}`}
    />
  );
}

export function LogoMark() {
  return (
    <Image
      src="/logo-mark.png"
      alt=""
      width={240}
      height={166}
      sizes="44px"
      className={`h-auto w-11 ${tone}`}
    />
  );
}
