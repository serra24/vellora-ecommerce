import Image from "next/image";

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Intro */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <span className="text-xs uppercase tracking-luxury text-vellora-400 font-semibold">Our Heritage</span>
        <h1 className="font-serif text-4xl sm:text-5xl text-vellora-900 font-medium">
          The Architecture of Quiet Luxury
        </h1>
        <p className="text-sm sm:text-base text-vellora-600 font-light leading-relaxed">
          Founded on the principle that true luxury whispers, Vellora crafts architectural silhouettes in natural, traceable Italian virgin wools, French mulberry silks, and Tuscan leathers.
        </p>
      </div>

      <div className="relative h-[480px] w-full bg-vellora-100 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?q=80&w=1500&auto=format&fit=crop"
          alt="Vellora Atelier Craftsmanship"
          fill
          className="object-cover"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 text-xs text-vellora-600 leading-relaxed">
        <div className="space-y-3">
          <h3 className="font-serif text-lg text-vellora-900 font-medium">Sculptural Form</h3>
          <p>
            Every blazer, coat, and trouser is patterned with soft shoulder deconstruction and precise drape, allowing graceful natural movement without rigidity.
          </p>
        </div>
        <div className="space-y-3">
          <h3 className="font-serif text-lg text-vellora-900 font-medium">Exceptional Materiality</h3>
          <p>
            We partner exclusively with multi-generational family mills in Biella, Como, and Porto. Every fiber is tested for tensile longevity and tactile purity.
          </p>
        </div>
        <div className="space-y-3">
          <h3 className="font-serif text-lg text-vellora-900 font-medium">Mindful Production</h3>
          <p>
            Limited edition batch drops eliminate deadstock. Surplus raw wool is recycled into internal pocket linings and bespoke garment bags.
          </p>
        </div>
      </div>
    </div>
  );
}
