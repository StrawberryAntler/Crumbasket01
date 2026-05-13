import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";

const BOARD_MEMBERS = [
  {
    name: "Board Member",
    role: "Executive Director",
    bio: "Coming soon.",
  },
  {
    name: "Board Member",
    role: "Director of Ministry Relations",
    bio: "Coming soon.",
  },
  {
    name: "Board Member",
    role: "Director of Finance",
    bio: "Coming soon.",
  },
  {
    name: "Board Member",
    role: "Director of Partnerships",
    bio: "Coming soon.",
  },
];

export default function Board() {
  return (
    <PageLayout>
      <Seo
        path="/board"
        title="Board of Directors | The Crumb Basket Foundation"
        description="Meet the volunteer board of directors who steward The Crumb Basket Foundation — a Christian non-profit dedicated to funding Gospel ministry through pooled monthly giving."
      />

      <Section className="pt-20 pb-24 px-6">
        <Container className="max-w-[800px]">
          <div className="text-center mb-16">
            <Reveal>
              <p className="text-[13px] font-bold uppercase tracking-widest text-muted-foreground mb-4">Leadership</p>
              <h1 className="text-[40px] md:text-[56px] font-black tracking-[-0.03em] text-primary leading-tight mb-4">
                Board of Directors
              </h1>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="text-[17px] text-muted-foreground max-w-xl mx-auto">
                Our board is composed of believers committed to faithful stewardship, Gospel impact, and transparent governance.
              </p>
            </Reveal>
          </div>

          <div className="grid sm:grid-cols-2 gap-6">
            {BOARD_MEMBERS.map((member, i) => (
              <Reveal key={i} delay={0.1 + i * 0.07}>
                <div className="bg-white/60 rounded-[24px] border border-border p-7">
                  <div className="w-14 h-14 rounded-[16px] bg-gradient-to-br from-[#E8EEF2] to-[#C9D8E2] mb-4 flex items-center justify-center">
                    <span className="text-[22px] font-black text-[#294152]">
                      {member.name.charAt(0)}
                    </span>
                  </div>
                  <h3 className="text-[17px] font-bold text-primary mb-1">{member.name}</h3>
                  <p className="text-[13px] font-bold text-muted-foreground uppercase tracking-wider mb-3">{member.role}</p>
                  <p className="text-[14px] text-muted-foreground leading-relaxed">{member.bio}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.4}>
            <p className="text-center text-[14px] text-muted-foreground mt-12">
              Full board bios coming soon. For governance inquiries, please{" "}
              <a href="/contact" className="font-semibold text-primary hover:opacity-80 transition-opacity">contact us</a>.
            </p>
          </Reveal>
        </Container>
      </Section>
    </PageLayout>
  );
}
