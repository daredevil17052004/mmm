'use client';

export default function OnboardingGameLayout({ children }: { children: React.ReactNode }) {
    return (
        <div className="h-screen text-white text-center overflow-y-auto overflow-x-hidden"
            style={{
                background: `
          radial-gradient(ellipse 60% 50% at 20% 110%, rgba(204, 59, 59, 0.35) 0%, transparent 100%),
          radial-gradient(ellipse 70% 60% at 50% 110%, rgba(170, 55, 140, 0.45) 0%, transparent 100%),
          radial-gradient(ellipse 60% 50% at 80% 110%, rgba(101, 173, 224, 0.35) 0%, transparent 100%),
          #000000
        `,
                margin: 0,
                padding: 0,
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
            }}>
            {children}
        </div>
    );
}