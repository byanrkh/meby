import { Cormorant_Garamond, Newsreader } from "next/font/google";

const Cormorant = Cormorant_Garamond({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

const Newsreaders = Newsreader({
  weight: ["300", "400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export { Cormorant, Newsreaders };
