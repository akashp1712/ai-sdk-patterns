import { AUTHOR, COURSE_UPDATED } from "@/lib/site";

function formatIsoDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${months[month - 1]} ${day}, ${year}`;
}

export function AuthorByline() {
  return (
    <p className="text-[15px] text-muted-foreground/75 pt-10 mt-10">
      Written by{" "}
      <a
        href={AUTHOR.url}
        target="_blank"
        rel="noopener noreferrer"
        className="text-foreground/80 hover:text-foreground hover:underline underline-offset-4"
      >
        {AUTHOR.name}
      </a>
      <span className="mx-2 text-border/80">·</span>
      Updated {formatIsoDate(COURSE_UPDATED)}
    </p>
  );
}
