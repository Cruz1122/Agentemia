/**
 * Panel de branding para páginas de autenticación.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { useEffect, useState } from "react";
import { GraduationCap, Calendar, BarChart, Bell } from "lucide-react";
import { authLabels } from "@/labels";

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface AGBrandingPanelProps {
  appName?: string;
}

function FeatureCarousel({ features }: Readonly<{ features: Feature[] }>) {
  const [currentSlide, setCurrentSlide] = useState(() => {
    // Inicializar en 0 si hay menos de 2 features
    return features.length <= 1 ? 0 : 0;
  });

  useEffect(() => {
    if (features.length <= 1) {
      return;
    }

    const timer = globalThis.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % features.length);
    }, 4500);

    return () => globalThis.clearInterval(timer);
  }, [features.length]);

  return (
    <div className="relative w-full">
      <div className="overflow-hidden">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {features.map((feature, index) => (
            <div key={index} className="w-full shrink-0 px-2">
              <div className="h-full rounded-xl border border-white/10 bg-white/5 p-6 flex flex-col items-center text-center gap-3">
                <div className="flex items-center justify-center rounded-full bg-primary/15 p-3 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-white text-lg font-semibold">{feature.title}</h3>
                {feature.description && (
                  <p className="text-text-secondary text-sm leading-relaxed">{feature.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-center gap-2 mt-4">
        {features.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`Ir a la tarjeta ${index + 1}`}
            className={`h-2.5 w-2.5 rounded-full transition-colors ${
              index === currentSlide ? "bg-primary" : "bg-white/20"
            }`}
            onClick={() => setCurrentSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}

export function AGBrandingPanel({ appName }: Readonly<AGBrandingPanelProps>) {
  const labels = authLabels;
  
  const features: Feature[] = [
    {
      icon: <Calendar className="w-5 h-5" />,
      title: labels.feature1Title,
      description: labels.feature1Description,
    },
    {
      icon: <BarChart className="w-5 h-5" />,
      title: labels.feature2Title,
      description: labels.feature2Description,
    },
    {
      icon: <Bell className="w-5 h-5" />,
      title: labels.feature3Title,
      description: labels.feature3Description,
    },
  ];

  const title = labels.brandingTitle;
  const description = labels.brandingDescription;
  const displayAppName = appName || labels.appName;

  return (
    <div className="hidden lg:flex w-full max-w-[760px] h-full mx-auto flex-col items-center justify-center bg-[#131118] border-r border-[#2e2839] relative overflow-hidden p-12 xl:p-16">
      {/* Logo */}
      <div className="flex items-center gap-4 text-white z-10">
        <div className="size-8 text-primary">
          <GraduationCap className="w-full h-full" />
        </div>
        <h2 className="text-white text-2xl font-bold leading-tight tracking-[-0.015em]">
          {displayAppName}
        </h2>
      </div>

      {/* Main Content */}
      <div className="flex flex-col gap-10 max-w-[640px] w-full z-10 items-center text-center mt-8">
        <div className="flex flex-col gap-4">
          <h1 className="text-white tracking-tight text-4xl xl:text-5xl font-black leading-[1.1]">
            {title}
          </h1>
          <p className="text-text-secondary text-lg font-normal leading-relaxed max-w-[540px] mx-auto">
            {description}
          </p>
        </div>

        <FeatureCarousel features={features} />
      </div>

      {/* Copyright */}
      <p className="absolute bottom-6 text-xs text-text-secondary/50 z-10">
        {labels.copyright}
      </p>

      {/* Background Glow Effect */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
    </div>
  );
}
