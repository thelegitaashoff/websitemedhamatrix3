import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Linkedin, Twitter, Mail } from "lucide-react";

// Lazy image component with intersection observer
const LazyImage: React.FC<{
  src: string;
  alt: string;
  className: string;
}> = ({ src, alt, className }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={imgRef} className="relative overflow-hidden">
      {isInView && (
        <img
          src={src}
          alt={alt}
          className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
          onLoad={() => setIsLoaded(true)}
        />
      )}
      {!isLoaded && isInView && (
        <div className="w-full h-80 bg-gray-200 animate-pulse flex items-center justify-center">
          <div className="text-gray-400">Loading...</div>
        </div>
      )}
      {!isInView && (
        <div className="w-full h-80 bg-gray-100"></div>
      )}
    </div>
  );
};

const TeamSection = () => {
  const team = [
      {
      name: "Dr. Sujay Patil",
      role: "Consultant Psychiatrist",
      image: require("../assets/team/Dr.Sujay_Patil.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
  {
      name: "Dr. Harshavardhan Malokar",
      role: "Consultant Obstetrician",
      image: require("../assets/team/Dr.Harshavardhan_Malokar.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
  {
      name: "Mrs. Smita Pande",
      role: "Counsellor",
      image: require("../assets/team/Smita_Pande.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
  {
      name: "Mr. Ashish Patil",
      role: "Counsellor",
      image: require("../assets/team/Mr.Ashish_Patil.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
    {
      name: "Miss. Rasika Palkar",
      role: "Counsellor",
      image: require("../assets/team/Rasika_Palkar.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
      {
      name: "Mrs. pooja wankhade",
      role: "Counsellor",
      image: require("../assets/team/Mrs Pooja wankhade.png"),
      bio: "Focused on academic planning and personal development for students.",
    },
  ];

  return (
    <section id="team" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Meet Our
            <span className="block text-primary">Expert Team</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our team combines deep clinical expertise with cutting-edge technology 
            to create solutions that truly serve mental health professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {team.map((member, index) => (
            <Card key={index} className="group hover:shadow-xl hover:-translate-y-2 transition-all duration-300 overflow-hidden border-0 shadow-md">
              <CardContent className="p-0">
                {/* Lazy Loaded Image */}
                <div className="relative overflow-hidden bg-gradient-to-b from-blue-50/50 to-white">
                  <LazyImage
                    src={member.image}
                    alt={member.name}
                    className="w-full h-80 object-contain object-top group-hover:scale-102 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>

                {/* Content */}
                <div className="p-6 bg-white">
                  <h3 className="text-xl font-bold mb-2">{member.name}</h3>
                  <p className="text-primary font-semibold mb-3">{member.role}</p>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {member.bio}
                  </p>

                  {/* Social Links */}
                  {/* <div className="flex space-x-3">
                    <a
                      href={member.linkedin}
                      className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={`${member.name}'s LinkedIn`}
                    >
                      <Linkedin className="w-4 h-4" />
                    </a>
                    <a
                      href={member.twitter}
                      className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={`${member.name}'s Twitter`}
                    >
                      <Twitter className="w-4 h-4" />
                    </a>
                    <a
                      href={`mailto:${member.email}`}
                      className="w-8 h-8 bg-muted rounded-full flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition-colors"
                      aria-label={`Email ${member.name}`}
                    >
                      <Mail className="w-4 h-4" />
                    </a>
                  </div> */}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Company Values */}
        <div className="mt-20 text-center">
          <h3 className="text-2xl font-bold mb-8">Our Values</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div>
              <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-primary-foreground">🎯</span>
              </div>
              <h4 className="font-semibold mb-2">Clinical Excellence</h4>
              <p className="text-muted-foreground text-sm">
                Every feature is designed with clinical best practices and evidence-based care in mind.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-gradient-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl text-secondary-foreground">🔒</span>
              </div>
              <h4 className="font-semibold mb-2">Privacy First</h4>
              <p className="text-muted-foreground text-sm">
                We prioritize client confidentiality and data security above all else.
              </p>
            </div>
            <div>
              <div className="w-16 h-16 bg-card shadow-soft rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h4 className="font-semibold mb-2">User-Centered</h4>
              <p className="text-muted-foreground text-sm">
                Our platform is built by clinicians, for clinicians - we understand your needs.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeamSection;