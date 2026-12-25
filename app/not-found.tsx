import { Letter } from "@/components/letter/Letter";

export default function NotFound() {
  return (
    <Letter
      aside={
        <>
          <p>
            I say “under construction” because it sounds better than “I do not know this address”. (Maybe it was here
            once. Maybe it will be here next week. Maybe you typed it with cold hands.)
          </p>
          <p>In any case, you did nothing wrong.</p>
        </>
      }
      back={{ href: "/", label: "the homepage" }}
    />
  );
}
