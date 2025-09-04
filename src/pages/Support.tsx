import { DashboardLayout } from "@/components/layout/DashboardLayout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { 
  HelpCircle, 
  MessageCircle, 
  Phone, 
  Mail, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  BookOpen,
  Video,
  FileText
} from "lucide-react"

const faqs = [
  {
    question: "How do I get paid for completed tasks?",
    answer: "Payments are processed through our secure wallet system. Once a client approves your work, the payment is released to your wallet within 24-48 hours. You can then withdraw funds to your M-Pesa account or bank account."
  },
  {
    question: "What's the commission fee for RemoKenya?",
    answer: "RemoKenya charges a 10% service fee on all completed projects. This fee covers platform maintenance, payment processing, and customer support services."
  },
  {
    question: "How do I increase my chances of winning bids?",
    answer: "Focus on creating detailed proposals, showcase relevant portfolio work, maintain competitive pricing, respond quickly to client messages, and build positive reviews from completed projects."
  },
  {
    question: "Can I work with international clients?",
    answer: "Yes! RemoKenya connects Kenyan freelancers with both local and international clients. All payments are processed in Kenyan Shillings for your convenience."
  },
  {
    question: "What happens if there's a dispute with a client?",
    answer: "Our support team mediates disputes fairly. We review project requirements, communication history, and deliverables to reach a resolution that protects both freelancers and clients."
  }
]

const tickets = [
  {
    id: "TK001",
    subject: "Payment not received",
    status: "Open",
    priority: "High",
    created: "2 hours ago"
  },
  {
    id: "TK002", 
    subject: "Profile verification issue",
    status: "In Progress",
    priority: "Medium",
    created: "1 day ago"
  },
  {
    id: "TK003",
    subject: "How to update portfolio",
    status: "Resolved",
    priority: "Low", 
    created: "3 days ago"
  }
]

export default function Support() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Help & Support</h1>
          <p className="text-muted-foreground mt-2">Get assistance and find answers to your questions</p>
        </div>

        <Tabs defaultValue="faq" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="faq">FAQ</TabsTrigger>
            <TabsTrigger value="contact">Contact Us</TabsTrigger>
            <TabsTrigger value="tickets">Support Tickets</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          <TabsContent value="faq" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <HelpCircle className="h-5 w-5" />
                  Frequently Asked Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Accordion type="single" collapsible className="w-full">
                  {faqs.map((faq, index) => (
                    <AccordionItem key={index} value={`item-${index}`}>
                      <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </CardContent>
            </Card>

            <Card className="card-shadow bg-gradient-to-r from-primary/5 to-kenyan/5">
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold text-foreground mb-2">Still need help?</h3>
                <p className="text-muted-foreground mb-4">Can't find what you're looking for? Our support team is here to help!</p>
                <Button variant="kenyan">Contact Support</Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="contact" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Contact Information */}
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Get in Touch</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Mail className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">Email Support</p>
                      <p className="text-sm text-muted-foreground">support@remokenya.com</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-kenyan/10 flex items-center justify-center">
                      <Phone className="h-5 w-5 text-kenyan" />
                    </div>
                    <div>
                      <p className="font-medium">Phone Support</p>
                      <p className="text-sm text-muted-foreground">+254 700 123 456</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
                      <Clock className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">Business Hours</p>
                      <p className="text-sm text-muted-foreground">Mon-Fri: 8AM-6PM EAT</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                      <MessageCircle className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">Live Chat</p>
                      <p className="text-sm text-muted-foreground">Available 24/7</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Form */}
              <Card className="card-shadow">
                <CardHeader>
                  <CardTitle>Send us a Message</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input id="subject" placeholder="How can we help you?" />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="priority">Priority</Label>
                    <select className="w-full p-2 border border-input rounded-md bg-background">
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea 
                      id="message" 
                      rows={6}
                      placeholder="Describe your issue or question in detail..."
                    />
                  </div>

                  <Button variant="kenyan" className="w-full">Send Message</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="tickets" className="space-y-6">
            <Card className="card-shadow">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Support Tickets</CardTitle>
                <Button variant="kenyan">New Ticket</Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {tickets.map((ticket) => (
                    <div key={ticket.id} className="border border-border rounded-lg p-4 hover:bg-muted/50 transition-smooth">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-sm font-medium">{ticket.id}</span>
                          <Badge 
                            variant={ticket.status === 'Open' ? 'destructive' : 
                                   ticket.status === 'In Progress' ? 'default' : 'secondary'}
                          >
                            {ticket.status === 'Open' && <AlertCircle className="h-3 w-3 mr-1" />}
                            {ticket.status === 'Resolved' && <CheckCircle className="h-3 w-3 mr-1" />}
                            {ticket.status}
                          </Badge>
                          <Badge variant="outline" className={
                            ticket.priority === 'High' ? 'border-red-200 text-red-700' :
                            ticket.priority === 'Medium' ? 'border-yellow-200 text-yellow-700' :
                            'border-gray-200 text-gray-700'
                          }>
                            {ticket.priority}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">{ticket.created}</span>
                      </div>
                      <h3 className="font-medium text-foreground mb-2">{ticket.subject}</h3>
                      <Button variant="outline" size="sm">View Details</Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="resources" className="space-y-6">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card className="card-shadow hover:shadow-lg transition-smooth cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center mx-auto mb-4">
                    <BookOpen className="h-6 w-6 text-blue-600" />
                  </div>
                  <h3 className="font-semibold mb-2">User Guide</h3>
                  <p className="text-sm text-muted-foreground mb-4">Complete guide to using RemoKenya platform</p>
                  <Button variant="outline" size="sm">Read Guide</Button>
                </CardContent>
              </Card>

              <Card className="card-shadow hover:shadow-lg transition-smooth cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center mx-auto mb-4">
                    <Video className="h-6 w-6 text-green-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Video Tutorials</h3>
                  <p className="text-sm text-muted-foreground mb-4">Watch step-by-step video tutorials</p>
                  <Button variant="outline" size="sm">Watch Videos</Button>
                </CardContent>
              </Card>

              <Card className="card-shadow hover:shadow-lg transition-smooth cursor-pointer">
                <CardContent className="p-6 text-center">
                  <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-6 w-6 text-purple-600" />
                  </div>
                  <h3 className="font-semibold mb-2">Best Practices</h3>
                  <p className="text-sm text-muted-foreground mb-4">Tips for successful freelancing</p>
                  <Button variant="outline" size="sm">Learn More</Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  )
}