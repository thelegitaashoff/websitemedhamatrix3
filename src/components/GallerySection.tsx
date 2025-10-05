import React from "react";
import { Card, CardContent } from "./ui/card";
import { Star, Quote } from "lucide-react";

const GallerySection = () => {
  const testimonials = [
    {
      name: "Dr. Sarah Johnson",
      role: "Clinical Psychologist",
      image: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "MedhaMatrix has transformed my practice. The scheduling system alone has saved me 10 hours per week, and my clients love the secure messaging feature."
    },
    {
      name: "Michael Chen, LMFT",
      role: "Marriage & Family Therapist",
      image: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "The family therapy tools are incredible. Being able to track relationship dynamics over time has greatly improved my treatment outcomes."
    },
    {
      name: "Dr. Amanda Rodriguez",
      role: "Trauma Specialist",
      image: "https://images.unsplash.com/photo-1594824723515-4e1d089d5e8d?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "As a trauma therapist, security is paramount. MedhaMatrix's HIPAA compliance and encryption give me complete peace of mind."
    },
    {
      name: "James Thompson, LPC",
      role: "Addiction Counselor",
      image: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "The progress tracking features help me monitor my clients' recovery journey with precision. It's made my interventions much more effective."
    },
    {
      name: "Dr. Lisa Park",
      role: "Child Psychologist",
      image: "https://images.unsplash.com/photo-1551836022-deb4988cc6c0?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "Working with children requires special tools, and MedhaMatrix delivers. The parent communication features are particularly outstanding."
    },
    {
      name: "Robert Wilson, LCSW",
      role: "Clinical Social Worker",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face",
      rating: 5,
      text: "The comprehensive case management system has streamlined my workflow. I can focus more on my clients and less on paperwork."
    }
  ];

  return (
    <section id="gallery" className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Trusted by
            <span className="block text-primary">Leading Professionals</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Hear from counselors who have transformed their practice with MedhaMatrix.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="group hover:shadow-soft transition-all duration-300 h-full">
              <CardContent className="p-8">
                {/* Rating */}
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                  ))}
                </div>

                {/* Quote Icon */}
                <Quote className="w-8 h-8 text-primary/20 mb-4" />

                {/* Testimonial Text */}
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  "{testimonial.text}"
                </p>

                {/* Author */}
                <div className="flex items-center">
                  <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full object-cover mr-4"
                  />
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Section */}
        <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div>
            <div className="text-4xl font-bold text-primary mb-2">4.9</div>
            <div className="text-muted-foreground">Average Rating</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">98%</div>
            <div className="text-muted-foreground">Client Satisfaction</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">50%</div>
            <div className="text-muted-foreground">Time Saved</div>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-2">24/7</div>
            <div className="text-muted-foreground">Support Available</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default GallerySection;