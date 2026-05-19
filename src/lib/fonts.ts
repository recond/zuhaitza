import { Inter, Roboto, Poppins } from "next/font/google"

// Next.js requires each font loader call to be a top-level module-scope const.
const inter = Inter({ subsets: ["latin"], variable: "--font-body" })
const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" })
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-body" })

export const FONTS = {
  inter,
  roboto,
  poppins,
} as const
