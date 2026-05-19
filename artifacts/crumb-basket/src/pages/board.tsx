import { PageLayout } from "@/components/PageLayout";
import { Container } from "@/components/Container";
import { Seo } from "@/components/Seo";
import { Section } from "@/components/Section";
import { Reveal } from "@/components/Reveal";
import kevinImg from "@assets/unnamed_1779231423501.jpg";
import jeremyImg from "@assets/JeremyMorgan1_1779231404401.jpg";
import kyleImg from "@assets/KyleDraper1_1779231430141.jpg";

const BOARD_MEMBERS = [
  {
    name: "Kevin Hight",
    role: "Founder / Executive Director",
    img: kevinImg,
    bio: "Having been involved in various levels of ministry and leadership for 30+ years, Kevin is spearheading the vision of Crumb Basket. While planning his retirement from the workforce, one of his main priorities was to seek The Lord on how to best spend his time in accordance with his calling and desire to be a part of advancing The Kingdom. With experience in event promotion and fundraising in the past he knew he wanted to bring live Christian entertainment to whatever area the doors were opened to generate revenue to fund some ministry projects that he is passionate about. In the process of putting some of those pieces together, the vision from John 6:12 was born that added the crowd funding stream through small, almost insignificant donated amounts (Crumbs) to be pulled together, offered up to The Father, and create a significant impact those organizations who are on the frontlines doing ministry advancing The Kingdom and need financial support from time to time. Kevin and his wife Tonya live in East Texas with their two dogs Max a labrador retriever who would live in the water if allowed, and Dumplin' a long-haired dachshund who just likes to be the boss. They are members of Carpenter's Way Church and enjoy road trips and time with family and friends.",
  },
  {
    name: "Jeremy Morgan",
    role: "Director",
    img: jeremyImg,
    bio: "Jeremy comes to Crumb Basket after two decades of ministry and leadership. As a former Children's Pastor and current Men's Ministry leader, Jeremy has proven himself a faithful servant and steward with a deep-rooted passion for The Truth of the Gospel and the life change that it brings. He stands as a great example of the hands and feet of Jesus in his family and community. Jeremy currently works as Rehabilitation Services Director at CC Young Senior Living in the Whiterock Lake area of DFW, where he directs a team of more than 40 therapists – physical, occupational, and speech. He and his wife Carrie live in North Texas with their two awesome children.",
  },
  {
    name: "Kyle Draper",
    role: "Director",
    img: kyleImg,
    bio: null,
  },
  {
    name: "Tonya Hight",
    role: "Director",
    img: null,
    bio: null,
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
        <Container className="max-w-[860px]">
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

          <div className="flex flex-col gap-8">
            {BOARD_MEMBERS.map((member, i) => (
              <Reveal key={i} delay={0.08 + i * 0.07}>
                <div className="bg-white/70 rounded-[24px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col sm:flex-row gap-0">
                  {/* Photo */}
                  <div className="sm:w-[200px] shrink-0">
                    {member.img ? (
                      <img
                        src={member.img}
                        alt={member.name}
                        className="w-full h-[220px] sm:h-full object-cover object-top"
                      />
                    ) : (
                      <div className="w-full h-[120px] sm:h-full bg-gradient-to-br from-[#E8EEF2] to-[#C9D8E2] flex items-center justify-center">
                        <span className="text-[40px] font-black text-[#294152]/30">
                          {member.name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  {/* Text */}
                  <div className="p-7 flex flex-col justify-center">
                    <h3 className="text-[20px] font-bold text-primary mb-0.5">{member.name}</h3>
                    <p className="text-[12px] font-bold text-muted-foreground uppercase tracking-wider mb-3">{member.role}</p>
                    {member.bio ? (
                      <p className="text-[14px] text-muted-foreground leading-relaxed">{member.bio}</p>
                    ) : (
                      <p className="text-[14px] text-muted-foreground italic">Bio coming soon.</p>
                    )}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </Section>
    </PageLayout>
  );
}
