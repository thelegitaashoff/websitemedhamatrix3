import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Brain, Heart, Users2, Baby, Zap, Shield } from "lucide-react";

const ServicesSection = () => {
  const services = [
    {
      icon: Brain,
      title: "IQ Test",
      description: "Evaluate students' cognitive abilities using standardized IQ assessments.",
      features: ["Intelligence Evaluation", "Cognitive Skills Analysis", "Personalized Feedback", "Progress Tracking"]
    },
    {
      icon: Heart,
      title: "Counseling Services",
      description: "Professional guidance for students to support emotional health and well-being.",
      features: ["Individual Counseling", "Academic & Career Support", "Mental Wellness Sessions", "Goal Setting"]
    },
    {
      icon: Users2,
      title: "CBT Test (Computer-Based Test)",
      description: "Manage group sessions, track individual progress within groups, and facilitate group communication.",
      features: ["Online Testing", "Instant Results", "Secure Environment", "Adaptive Question Formats"]
    },
    {
      icon: Baby,
      title: "EQ Test (Emotional Intelligence)",
      description: "Measure emotional intelligence and interpersonal skills for holistic development.",
      features: ["Emotional Awareness", "Empathy Evaluation", "Social Skills Metrics", "Growth Recommendations"]
    },
    {
      icon: Zap,
      title: "REBT Test (Rational Emotive Behavior Therapy)",
      description: "Identify and address irrational beliefs affecting students' feelings and behavior.",
      features: ["Belief Assessment", "Coping Skills Measurement", "Thought Pattern Analysis", "Personalized Strategies"]
    },
    {
      icon: Shield,
      title: "Depression Scale Test",
      description: "Screen and measure levels of depression to guide timely support.",
      features: ["Symptom Screening", "Severity Assessment", "Confidential Reports", "Referral Guidance"]
    }
  ];

  return (
    <section id="services" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Specialized Services for
            <span className="block text-primary">Every Practice Area</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Whether you specialize in individual therapy, family counseling, or crisis intervention, 
            our platform adapts to your specific practice needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="group hover:shadow-soft transition-all duration-300 h-full">
              <CardHeader className="pb-4">
                <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <service.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <CardTitle className="text-xl">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6">{service.description}</p>
                <ul className="space-y-2">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm">
                      <div className="w-2 h-2 bg-primary rounded-full mr-3 flex-shrink-0"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* <div className="text-center mt-12">
          <Button size="lg" variant="outline" className="group">
            View All Specializations
            <Shield className="ml-2 w-5 h-5 group-hover:rotate-12 transition-transform" />
          </Button>
        </div> */}
      </div>
    </section>
  );
};

export default ServicesSection;