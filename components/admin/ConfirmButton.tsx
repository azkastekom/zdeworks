"use client";

/** Tombol submit dengan konfirmasi (untuk aksi hapus/reset). */
export function ConfirmButton({ message, children, ...rest }: { message: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button {...rest} onClick={(e) => { if (!window.confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
