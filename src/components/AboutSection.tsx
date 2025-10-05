import React from "react";
import { Button } from "./ui/button";
import { CheckCircle, ArrowRight } from "lucide-react";
import { Card, CardContent } from "./ui/card";

const AboutSection = () => {
  const achievements = [
    "Scientific IQ Testing Methods",
    "Instant Detailed Reports",
    "Expert Counseling Guidance",
    "Personalized Development Roadmaps"
  ];

  return (
    <section id="about" className="py-20">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div>
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              About
              <span className="block text-primary">MedhaMatrix</span>
            </h2>
            <div className="space-y-6 mb-8">
              <p className="text-xl text-muted-foreground leading-relaxed">
                Founded by mental health professionals, MedhaMatrix was created to bridge the gap 
                between traditional counseling practices and modern technology. We understand the 
                unique challenges students, parents, and counselors face today – from rising academic 
                pressure to emotional well-being concerns.
              </p>
              
              <p className="text-xl text-muted-foreground leading-relaxed">
                Our platform combines scientific IQ testing, instant reporting, and expert counseling 
                to provide a holistic approach for a child's mental and intellectual development. 
                With MedhaMatrix, you don't just get an IQ score – you get personalized insights, 
                guidance sessions, and a clear roadmap to help students grow with confidence and happiness.
              </p>
            </div>
            
            <div className="space-y-4 mb-8">
              {achievements.map((achievement, index) => (
                <div key={index} className="flex items-center">
                  <CheckCircle className="w-6 h-6 text-primary mr-3 flex-shrink-0" />
                  <span className="text-lg">{achievement}</span>
                </div>
              ))}
            </div>

            <Button size="lg" className="group">
              Start Your Child's Assessment
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-6">
            <Card className="text-center p-6 bg-gradient-primary text-primary-foreground">
              <CardContent className="p-0">
                <div className="text-4xl font-bold mb-2">5K+</div>
                <div className="text-primary-foreground/90">Students Tested</div>
              </CardContent>
            </Card>
            <Card className="text-center p-6 bg-gradient-secondary text-secondary-foreground">
              <CardContent className="p-0">
                <div className="text-4xl font-bold mb-2">1K+</div>
                <div className="text-secondary-foreground/90">IQ Reports</div>
              </CardContent>
            </Card>
            <Card className="text-center p-6 bg-card shadow-soft">
              <CardContent className="p-0">
                <div className="text-4xl font-bold mb-2 text-primary">95%</div>
                <div className="text-muted-foreground">Accuracy</div>
              </CardContent>
            </Card>
            <Card className="text-center p-6 bg-card shadow-soft">
              <CardContent className="p-0">
                <div className="text-4xl font-bold mb-2 text-primary">100+</div>
                <div className="text-muted-foreground">Expert Counselors</div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;