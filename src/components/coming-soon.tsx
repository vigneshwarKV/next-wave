import Link from "next/link";
import { Backdrop } from "@/components/backdrop";
import type { Feature } from "@/lib/features";
import { LogoMark } from "./logo";
import styles from "./coming-soon.module.css";

/**
 * Stands in for a feature whose launch phase hasn't opened yet (lib/features.ts). It never names
 * the feature: until launch, upcoming programs are described, not announced.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars -- which feature, kept for when copy differs per feature
export function ComingSoon({ feature }: { feature: Feature }) {
  return (
    <>
      <Backdrop orbs={["#8EC5FF", "#FFC27A"]} height={760} />
      <section className={styles.wrap}>
        <LogoMark size={30} />
        <p className="eyebrow">Coming soon</p>
        <h1 className={styles.h1}>
          Something new is <span className="accent">on its way</span>
        </h1>
        <p className={styles.lede}>We&apos;re opening NextWave in phases, and members get each new part first.</p>
        <Link href="/#benefits" className="btn gbtn">
          See what members gain
        </Link>
      </section>
    </>
  );
}
