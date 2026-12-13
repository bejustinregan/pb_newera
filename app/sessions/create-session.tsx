import { CreateSessionButton } from "./create-session-button";
import { card } from "./ui";

type Props = {
  today: string;
  hasBankAccount: boolean;
};

// Ditampilkan saat tidak ada jadwal aktif
export function CreateSession(props: Props) {
  return (
    <>
      <section className={card}>
        <h2 className="font-semibold">Belum ada jadwal</h2>
        <p className="mt-1 text-sm opacity-70">
          Tekan tombol + di bawah untuk membuat jadwal main berikutnya.
        </p>
      </section>
      <CreateSessionButton {...props} />
    </>
  );
}
