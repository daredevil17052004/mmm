"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Sparkles, Building2, ArrowLeft, Zap, type LucideIcon } from "lucide-react";

interface Plan {
  name: string;
  subtitle: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  icon: LucideIcon;
  popular: boolean;
  color: "red" | "magenta" | "blue";
}

const plans: Plan[] = [
  {
    name: "Free",
    subtitle: "Get Started",
    price: "₹0",
    period: "/month",
    description: "Try Creo with limited credits to experience AI-powered content.",
    features: [
      "10 AI credits",
      "Access to basic AI models",
      "10 content templates",
      "Single platform export",
      "Basic analytics",
    ],
    icon: Zap,
    popular: false,
    color: "red",
  },
  {
    name: "Pro",
    subtitle: "For Solo Creators",
    price: "₹1,999",
    period: "/month",
    description: "Everything you need to create agency-level content on your own.",
    features: [
      "Unlimited AI-generated content",
      "Access to all latest AI models",
      "50+ content templates",
      "Brand voice customization",
      "Multi-platform publishing",
      "Priority support",
      "Export in all formats",
      "Analytics dashboard",
    ],
    icon: Sparkles,
    popular: true,
    color: "magenta",
  },
  {
    name: "Enterprise",
    subtitle: "For Organizations",
    price: "₹9,999",
    period: "/month",
    description: "Scale your content operations with your entire team.",
    features: [
      "Everything in Pro, plus:",
      "Unlimited team members",
      "Centralized brand management",
      "Role-based access control",
      "Custom AI model training",
      "API access & integrations",
      "Dedicated account manager",
      "Custom onboarding & training",
      "SLA guarantee",
      "Invoice billing",
    ],
    icon: Building2,
    popular: false,
    color: "blue",
  },
];

const Pricing = () => {
  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-hidden">
      {/* Brand Gradient Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-red-500/30 rounded-full blur-[150px] translate-y-1/2 -translate-x-1/4" />
        <div className="absolute bottom-0 left-1/2 w-[700px] h-[500px] bg-pink-500/40 rounded-full blur-[150px] translate-y-1/3 -translate-x-1/2" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-500/30 rounded-full blur-[150px] translate-y-1/2 translate-x-1/4" />
      </div>

      {/* Back Button */}
      <div className="fixed top-6 left-6 z-50">
        <Button
          variant="ghost"
          onClick={() => window.location.href = '/home'}
          className="text-gray-200 hover:text-white hover:bg-white/10"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>
      </div>

      <div className="relative max-w-6xl mx-auto px-6 py-24">
        {/* Header */}
        <header className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-white">
            Simple, transparent pricing
          </h1>
          <CardDescription className="text-xl text-gray-200 max-w-2xl mx-auto">
            Do the work of a full creative team without hiring one.
            Choose the plan that fits your needs.
          </CardDescription>
        </header>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {plans.map((plan) => {
            const IconComponent = plan.icon;
            
            return (
              <Card
                key={plan.name}
                className={`relative backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] flex flex-col h-full ${
                  plan.color === 'red' 
                    ? 'border-red-500/40 bg-red-500/5 shadow-[0_0_60px_-15px] shadow-red-500/30'
                    : plan.color === 'magenta'
                    ? 'border-pink-500/50 bg-black shadow-[0_0_60px_-15px] shadow-pink-500/40'
                    : 'border-blue-500/40 bg-blue-500/5 shadow-[0_0_60px_-15px] shadow-blue-500/30'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <Badge className="bg-gradient-to-r from-red-500 via-pink-500 to-blue-500 text-background border-0 px-4 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}

                <CardHeader className="pb-4">
                  {/* Plan Icon & Name */}
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      plan.color === 'red' ? 'bg-red-500'
                      : plan.color === 'magenta' ? 'bg-pink-500'
                      : 'bg-blue-500'
                    }`}>
                      <IconComponent className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-xl text-white">{plan.name}</CardTitle>
                      <CardDescription className="text-gray-200">{plan.subtitle}</CardDescription>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6 flex-1">
                  {/* Price */}
                  <div>
                    <span className="text-4xl font-bold text-white">{plan.price}</span>
                    <span className="text-gray-200">{plan.period}</span>
                  </div>

                  {/* Description */}
                  <CardDescription className="text-gray-200">{plan.description}</CardDescription>

                  <Separator className="bg-border/50" />

                  {/* Features */}
                  <ul className="space-y-3">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <Check className={`h-5 w-5 mt-0.5 shrink-0 ${
                          plan.color === 'red' ? 'text-red-500'
                          : plan.color === 'magenta' ? 'text-pink-500'
                          : 'text-blue-500'
                        }`} />
                        <span className="text-gray-200 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>

                <CardFooter>
                  <Button className={`w-full cursor-pointer ${
                    plan.color === 'red'
                      ? 'bg-red-500 hover:bg-red-500/90'
                      : plan.color === 'magenta'
                      ? 'bg-pink-500 hover:bg-pink-500/90'
                      : 'bg-blue-500 hover:bg-blue-500/90 text-white'
                  }`}>
                    {plan.price === "₹0" ? "Start Free" : "Get Started"}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>

        {/* Footer Note */}
        <CardDescription className="text-center mt-12 text-gray-200">
          All plans include a 14-day free trial. No credit card required.
        </CardDescription>
      </div>
    </div>
  );
};

export default Pricing;
