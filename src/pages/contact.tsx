import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Mail, Phone, MapPin, Linkedin } from 'lucide-react';

export default function ContactPage() {
  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-teal-600 via-blue-700 to-purple-900" />
        <div className="relative z-10 container mx-auto px-4 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Get in Touch
          </h1>
          <p className="text-xl max-w-3xl mx-auto opacity-90">
            Ready to modernize your business with enterprise-grade software and AI solutions? 
            Let's discuss how JCS Technologies can help.
          </p>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-16 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-5xl mx-auto">

            {/* Contact Information */}
            <div className="space-y-8">
              <div>
                <h2 className="text-3xl font-bold mb-6">Contact Information</h2>
                <p className="text-muted-foreground mb-8">
                  Have a question or want to discuss a project? Contact me by email, LinkedIn or phone.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Mail className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Email</h3>
                        <a href="mailto:info@jcstechnologies.com" className="text-primary underline break-all">info@jcstechnologies.com</a>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Phone className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Phone</h3>
                        <a href="tel:+18137314673" className="text-primary underline">813-731-4673</a>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <MapPin className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">Location</h3>
                        <p className="text-muted-foreground">New Bern, NC</p>
                        <p className="text-sm text-muted-foreground mt-1">Serving clients nationwide</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Linkedin className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold mb-1">LinkedIn</h3>
                        <a href="https://www.linkedin.com/in/johnsvercek" target="_blank" rel="noopener noreferrer" className="text-primary underline">
                          Connect with John Svercek
                        </a>
                        <p className="text-sm text-muted-foreground mt-1">30+ years of enterprise experience</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About John Svercek */}
      <section className="py-16 bg-muted">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold mb-6">About Our Founder</h2>
            <p className="text-lg text-muted-foreground mb-6">
              JCS Technologies is led by <strong>John Svercek</strong>, a veteran software engineering leader 
              with over 30 years of experience at major enterprises including IBM, Verizon, and CUNA Mutual Group.
            </p>
            <p className="text-lg text-muted-foreground mb-6">
              Throughout his career, John has consistently demonstrated the ability to identify market opportunities, 
              lead technological innovation, and deliver measurable business results. His expertise spans enterprise 
              software architecture, system integration, legacy modernization, and now, artificial intelligence.
            </p>
            <p className="text-lg text-muted-foreground">
              With JCS Technologies, John brings Fortune 500-level engineering standards and AI expertise to 
              businesses of all sizes, helping them modernize operations and achieve competitive advantage through 
              technology.
            </p>
          </div>
        </div>
      </section>

      {/* Back to Home */}
      <section className="py-8 bg-background border-t">
        <div className="container mx-auto px-4 text-center">
          <Button asChild variant="outline">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
