import React from "react";
import { Card, CardContent } from "./ui/card";
import { Calendar, MessageSquare, Shield, BarChart, FileText, Users } from "lucide-react";

const FeaturesSection = () => {
  const features = [
    {
      icon: Calendar,
      title: "Smart Scheduling",
      description: "Automated appointment booking with calendar integration and reminder notifications."
    },
    {
      icon: MessageSquare,
      title: "Secure Messaging",
      description: "HIPAA-compliant communication platform for client-counselor interactions."
    },
    {
      icon: Shield,
      title: "Data Protection",
      description: "End-to-end encryption and compliance with healthcare privacy regulations."
    },
    {
      icon: BarChart,
      title: "Progress Tracking",
      description: "Advanced analytics to monitor client progress and treatment outcomes."
    },
    {
      icon: FileText,
      title: "Digital Records",
      description: "Comprehensive electronic health records with customizable templates."
    },
    {
      icon: Users,
      title: "Client Management",
      description: "Complete client profiles with treatment history and care plans."
    }
  ];

  return (
    <section id="features" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Everything You Need to
            <span className="block text-primary">Excel as a Counselor</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Our comprehensive platform provides all the tools you need to deliver exceptional 
            care while managing your practice efficiently.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="group hover:shadow-soft transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                  <feature.icon className="w-8 h-8 text-primary-foreground" />
                </div>
                <h3 className="text-xl font-semibold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;