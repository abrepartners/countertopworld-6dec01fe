import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Builds an E.164 tel: href from a displayed US phone number, e.g. "(501) 481-8117" -> "tel:+15014818117". */
export function telHref(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, '')
  const national = digits.length === 11 && digits.startsWith('1') ? digits.slice(1) : digits
  return `tel:+1${national}`
}
