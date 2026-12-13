import Link from "next/link";
import { CopyButton } from "@/app/components/copy-button";
import type { BankAccount } from "@/lib/bank";

type Props = {
  hostName: string;
  account: BankAccount | null;
  isHost: boolean;
};

// Rekening pembuat jadwal, tujuan transfer semua peserta
export function PaymentInfo({ hostName, account, isHost }: Props) {
  return (
    <div className="rounded-lg border border-black/10 p-3 text-sm dark:border-white/15">
      <p className="text-xs opacity-60">Transfer ke {isHost ? "kamu" : hostName}</p>
      {account ? (
        <div className="mt-1 flex items-center justify-between gap-3">
          <p className="min-w-0 break-words">
            {account.bank_name}{" "}
            <span className="font-semibold tabular-nums">{account.account_number}</span>
          </p>
          <CopyButton text={account.account_number} label="Salin nomor rekening" />
        </div>
      ) : isHost ? (
        <p className="mt-1">
          Nomor rekening belum diisi.{" "}
          <Link href="/profile" className="text-emerald-600 underline underline-offset-2">
            Isi di Profil
          </Link>
        </p>
      ) : (
        <p className="mt-1 opacity-70">Nomor rekening belum diisi.</p>
      )}
    </div>
  );
}
