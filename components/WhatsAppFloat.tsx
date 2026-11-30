import { waLink } from "@/lib/site";

export function WhatsAppFloat() {
  return (
    <a
      href={waLink("Halo ZDE, saya ingin bertanya tentang layanan Anda.")}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat WhatsApp Customer Service ZDE"
      className="group fixed right-5 bottom-5 z-40 hidden size-14 lg:grid place-items-center rounded-full bg-[#25D366] text-white shadow-lift transition hover:scale-105"
    >
      <span className="absolute inset-0 rounded-full bg-[#25D366] [animation:pulse-ring_2s_ease-out_infinite]" aria-hidden />
      <svg viewBox="0 0 32 32" className="relative size-7 fill-current" aria-hidden>
        <path d="M16.04 3C9.4 3 4 8.36 4 14.97c0 2.11.56 4.17 1.62 5.99L4 27l6.2-1.6a12.1 12.1 0 0 0 5.83 1.48h.01c6.63 0 12.03-5.36 12.03-11.97C28.07 8.36 22.67 3 16.04 3Zm0 21.86h-.01a10 10 0 0 1-5.1-1.39l-.37-.22-3.68.95.98-3.57-.24-.37a9.9 9.9 0 0 1-1.53-5.29c0-5.5 4.49-9.97 10-9.97a9.96 9.96 0 0 1 9.99 9.98c0 5.5-4.49 9.88-10.04 9.88Zm5.48-7.42c-.3-.15-1.78-.87-2.05-.97-.28-.1-.48-.15-.68.15-.2.3-.78.97-.95 1.17-.18.2-.35.22-.65.07-.3-.15-1.27-.46-2.42-1.48a9.1 9.1 0 0 1-1.67-2.07c-.18-.3-.02-.46.13-.61.14-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.68-1.63-.93-2.23-.25-.59-.5-.5-.68-.51h-.58c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.47 1.07 2.88 1.22 3.08.15.2 2.1 3.2 5.09 4.48.71.31 1.27.49 1.7.63.71.23 1.36.2 1.88.12.57-.09 1.78-.73 2.03-1.43.25-.7.25-1.3.18-1.43-.08-.12-.28-.2-.58-.35Z" />
      </svg>
      <span className="pointer-events-none absolute right-16 hidden rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium whitespace-nowrap opacity-0 transition group-hover:opacity-100 sm:block">
        Butuh bantuan? Chat kami
      </span>
    </a>
  );
}
