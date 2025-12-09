/**
 * Panel de branding para páginas de autenticación.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import { GraduationCap, Calendar, BarChart, Bell, Lightbulb } from "lucide-react";
import { authLabels } from "@/labels";

interface Feature {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface AGBrandingPanelProps {
  variant?: "login" | "register";
  appName?: string;
}

export function AGBrandingPanel({ variant = "login", appName }: AGBrandingPanelProps) {
  const labels = authLabels;
  
  const features: Feature[] = variant === "login" 
      ? [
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
      ]
    : [
        {
          icon: <Calendar className="w-5 h-5" />,
          title: labels.featureRegister1,
          description: "",
        },
        {
          icon: <BarChart className="w-5 h-5" />,
          title: labels.featureRegister2,
          description: "",
        },
        {
          icon: <Lightbulb className="w-5 h-5" />,
          title: labels.featureRegister3,
          description: "",
        },
      ];

  const title = variant === "login" ? labels.brandingTitle : labels.brandingTitleRegister;
  const description = variant === "login" ? labels.brandingDescription : labels.brandingDescriptionRegister;
  const displayAppName = appName || (variant === "login" ? labels.appName : labels.appNameRegister);

  if (variant === "register") {
    return (
      <div className="hidden lg:flex w-[55%] h-full flex-col p-12 bg-[#131118] relative overflow-y-auto">
        {/* Background Image/Gradient overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30 z-0"
          style={{
            backgroundImage:
              "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD38fqvzuXezPA2dOh3pNj2qOtQSSOAc0BYbY1t_ECM2Vb1Z0WF3DCU7EDyGOfWuL9odQn4O8AaY1x248mMKXKbscbWlaKsdkVE58eQW7PXwOoYrvDcfFcnpd81KzfOdAAyM7gHZ4lH7_AW1KHsVLXWTlJnV4PZyTeF3Y2HaVsBOUJjLkMmoLkjVk3OBmHIcV273aOz8AdjfD_HazzfUd4d2I9qNgCIKQTMY3bgbn4iay2x2o4LVBBGFcmvLkuWNUb3HKrBL2z9i5e9')",
          }}
        ></div>
        <div className="relative z-10 flex flex-col h-full justify-between max-w-2xl mx-auto">
          {/* Logo Header */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-10 rounded-lg bg-primary text-white">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="text-white tracking-tight text-[24px] font-bold">{displayAppName}</span>
          </div>

          {/* Main Content */}
          <div className="flex flex-col gap-8 my-auto">
            <div>
              <h1 className="text-white tracking-tight text-[48px] font-bold leading-[1.1] mb-6">
                {title}
              </h1>
              <p className="text-slate-300 text-lg font-normal leading-relaxed max-w-lg">
                {description}
              </p>
            </div>

            {/* Placeholder Illustration Area */}
            <div className="w-full h-64 bg-primary/10 rounded-xl border border-primary/20 flex items-center justify-center overflow-hidden relative">
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/30 to-transparent"></div>
              {/* Abstract representation of a chart/schedule */}
              <div className="flex gap-4 items-end">
                <div className="w-8 h-16 bg-primary/40 rounded-t-sm"></div>
                <div className="w-8 h-24 bg-primary/60 rounded-t-sm"></div>
                <div className="w-8 h-32 bg-primary rounded-t-sm"></div>
                <div className="w-8 h-20 bg-primary/50 rounded-t-sm"></div>
              </div>
            </div>

            {/* Feature List */}
            <div className="space-y-4">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div className="text-primary flex items-center justify-center rounded-full bg-primary/10 p-2 shrink-0">
                    {feature.icon}
                  </div>
                  <p className="text-slate-200 text-base">{feature.title}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Footer/Copyright */}
          <div className="text-slate-500 text-sm">{labels.copyrightRegister}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="hidden lg:flex w-[55%] h-full flex-col justify-between bg-[#131118] border-r border-[#2e2839] relative overflow-y-auto p-12 xl:p-16">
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
      <div className="flex flex-col gap-10 max-w-[640px] z-10 mt-12">
        <div className="flex flex-col gap-4">
          <h1 className="text-white tracking-tight text-4xl xl:text-5xl font-black leading-[1.1]">
            {title}
          </h1>
          <p className="text-text-secondary text-lg font-normal leading-relaxed max-w-[540px]">
            {description}
          </p>
        </div>

        {/* Features List */}
        <div className="flex flex-col gap-6">
          {features.map((feature, index) => (
            <div key={index} className="flex items-start gap-4">
              <div className="mt-1 flex items-center justify-center rounded-full bg-primary/20 p-2 text-primary">
                {feature.icon}
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="text-white text-lg font-bold">{feature.title}</h3>
                {feature.description && (
                  <p className="text-text-secondary text-sm">{feature.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Decorative Illustration Placeholder */}
      <div className="mt-8 h-48 w-full rounded-xl bg-gradient-to-r from-primary/20 to-purple-900/40 border border-border-dark flex items-center justify-center overflow-hidden relative">
        <div className="absolute inset-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <GraduationCap className="text-primary/30 text-[120px]" />
      </div>

      {/* Background Glow Effect */}
      <div className="absolute top-[-20%] right-[-10%] w-[500px] h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none"></div>
    </div>
  );
}

