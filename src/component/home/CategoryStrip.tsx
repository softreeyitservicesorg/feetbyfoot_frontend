import { categories } from "@/constants/categories";
import CategoryCard from "../ui/CategoryCard";
import FadeIn from "../ui/FadeIn";

export default function CategoryStrip() {
  return (
    <section className="py-6 sm:py-8 md:py-10 overflow-hidden w-full">
      <div className="w-full px-1 sm:px-2">
        <div className="flex flex-col md:flex-row gap-3 sm:gap-4 md:gap-5 md:h-[420px] lg:h-[480px] xl:h-[520px]">

          {/* LEFT BIG IMAGE */}
          <FadeIn direction="left" className="w-full md:flex-1 md:h-full">
            <div className="flex h-[250px] sm:h-[350px] md:h-full min-h-[250px] sm:min-h-[350px] md:min-h-0">
              <CategoryCard {...categories.left} fill />
            </div>
          </FadeIn>

          {/* RIGHT SIDE 2x2 GRID */}
          <FadeIn direction="right" delay={100} className="w-full md:flex-1 md:h-full">
            <div className="flex flex-col gap-3 sm:gap-4 md:gap-5 md:h-full">
              {/* First Row */}
              <div className="flex gap-3 sm:gap-4 md:gap-5 h-[140px] sm:h-[180px] md:h-auto md:flex-1 md:min-h-0">
                <CategoryCard {...categories.right[0]} fill />
                <CategoryCard {...categories.right[1]} fill />
              </div>

              {/* Second Row */}
              <div className="flex gap-3 sm:gap-4 md:gap-5 h-[140px] sm:h-[180px] md:h-auto md:flex-1 md:min-h-0">
                <CategoryCard {...categories.right[2]} fill />
                <CategoryCard {...categories.right[3]} fill />
              </div>
            </div>
          </FadeIn>

        </div>
      </div>
    </section>
  );
}