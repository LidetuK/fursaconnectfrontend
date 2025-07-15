import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  User, 
  Phone, 
  Mail, 
  Users, 
  Briefcase, 
  Code, 
  Upload, 
  Calendar,
  Camera,
  Star,
  CheckCircle2,
  ArrowRight,
  ArrowLeft
} from 'lucide-react';

const expertiseAreas = [
  'Web Development',
  'Mobile App Development', 
  'Graphic Design',
  'UI/UX Design',
  'Google Ads',
  'Meta Ads',
  'TikTok Ads',
  'Email Marketing',
  'Cybersecurity',
  'Data Analysis',
  'Photography',
  'Videography',
  'Video Production',
  'Software Development'
];

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phoneNumber: z.string().min(10, 'Please enter a valid phone number'),
  email: z.string().email('Please enter a valid email address'),
  gender: z.enum(['male', 'female'], { required_error: 'Please select your gender' }),
  currentlyEmployed: z.enum(['yes', 'no'], { required_error: 'Please select employment status' }),
  contractType: z.string().optional(),
  expertiseAreas: z.array(z.string()).min(1, 'Please select at least one area of expertise'),
  experience: z.enum(['less-than-1', '1-3', '4-5', '6-plus'], { required_error: 'Please select your experience level' }),
  certifications: z.any().optional(),
  passportPhoto: z.any().optional(),
});

type FormData = z.infer<typeof formSchema>;

export const ExpertRegistryForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([]);
  const { toast } = useToast();
  
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      expertiseAreas: [],
    },
  });

  const totalSteps = 4;
  const progress = (currentStep / totalSteps) * 100;

  const onSubmit = async (data: FormData) => {
    try {
      console.log('Form submitted:', data);
      toast({
        title: "Registration Successful!",
        description: "Thank you for joining our expert network. We'll review your application and get back to you soon.",
      });
    } catch (error) {
      toast({
        title: "Registration Failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
    }
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleExpertiseChange = (area: string, checked: boolean) => {
    const current = form.getValues('expertiseAreas');
    if (checked) {
      form.setValue('expertiseAreas', [...current, area]);
      setSelectedExpertise([...selectedExpertise, area]);
    } else {
      form.setValue('expertiseAreas', current.filter(item => item !== area));
      setSelectedExpertise(selectedExpertise.filter(item => item !== area));
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <User className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="text-2xl font-semibold text-foreground">Personal Information</h3>
              <p className="text-muted-foreground">Tell us about yourself</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Full Name *
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your full name" {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phoneNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Phone Number *
                    </FormLabel>
                    <FormControl>
                      <Input placeholder="Enter your phone number" {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center gap-2">
                    <Mail className="w-4 h-4" />
                    Email Address *
                  </FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your email address" {...field} className="h-12" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="gender"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Gender *
                  </FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex gap-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="male" id="male" />
                        <Label htmlFor="male">Male</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="female" id="female" />
                        <Label htmlFor="female">Female</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Briefcase className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="text-2xl font-semibold text-foreground">Employment Status</h3>
              <p className="text-muted-foreground">Tell us about your current work situation</p>
            </div>

            <FormField
              control={form.control}
              name="currentlyEmployed"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="text-lg">Are you currently employed? *</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex gap-6"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="yes" id="employed-yes" />
                        <Label htmlFor="employed-yes">Yes</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="no" id="employed-no" />
                        <Label htmlFor="employed-no">No</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {form.watch('currentlyEmployed') === 'yes' && (
              <FormField
                control={form.control}
                name="contractType"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-lg">What is your contract type? *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-2 gap-4"
                      >
                        {['Freelance/Contract', 'Part-time', 'Full-time', 'None of the Above'].map((type) => (
                          <div key={type} className="flex items-center space-x-2">
                            <RadioGroupItem value={type.toLowerCase().replace(/\s+/g, '-')} id={type} />
                            <Label htmlFor={type}>{type}</Label>
                          </div>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Code className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="text-2xl font-semibold text-foreground">Expertise & Experience</h3>
              <p className="text-muted-foreground">Showcase your digital skills</p>
            </div>

            <FormField
              control={form.control}
              name="expertiseAreas"
              render={() => (
                <FormItem>
                  <FormLabel className="text-lg">Primary areas of digital expertise *</FormLabel>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-4">
                    {expertiseAreas.map((area) => (
                      <div key={area} className="flex items-center space-x-2">
                        <Checkbox
                          id={area}
                          checked={selectedExpertise.includes(area)}
                          onCheckedChange={(checked) => handleExpertiseChange(area, checked as boolean)}
                        />
                        <Label 
                          htmlFor={area} 
                          className="text-sm cursor-pointer hover:text-primary transition-colors"
                        >
                          {area}
                        </Label>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="experience"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel className="flex items-center gap-2 text-lg">
                    <Calendar className="w-4 h-4" />
                    Years of experience in your field *
                  </FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="grid grid-cols-2 gap-4"
                    >
                      {[
                        { value: 'less-than-1', label: 'Less than 1 year' },
                        { value: '1-3', label: '1-3 years' },
                        { value: '4-5', label: '4-5 years' },
                        { value: '6-plus', label: '6+ years' }
                      ].map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                          <RadioGroupItem value={option.value} id={option.value} />
                          <Label htmlFor={option.value}>{option.label}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <Upload className="w-12 h-12 text-primary mx-auto mb-3" />
              <h3 className="text-2xl font-semibold text-foreground">Documents & Photo</h3>
              <p className="text-muted-foreground">Upload your certifications and photo</p>
            </div>

            <div className="space-y-6">
              <div>
                <Label className="flex items-center gap-2 text-lg mb-4">
                  <Star className="w-4 h-4" />
                  Digital Skills Certifications
                </Label>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Click to upload or drag and drop your certifications
                  </p>
                  <p className="text-xs text-muted-foreground">
                    PDF, DOC, JPG, PNG (Max 1TB)
                  </p>
                  <Input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    className="hidden"
                    {...form.register('certifications')}
                  />
                </div>
              </div>

              <div>
                <Label className="flex items-center gap-2 text-lg mb-4">
                  <Camera className="w-4 h-4" />
                  Recent Passport Photo *
                </Label>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <Camera className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload a recent passport-style photo
                  </p>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG (Max 10MB)
                  </p>
                  <Input
                    type="file"
                    accept=".jpg,.jpeg,.png"
                    className="hidden"
                    {...form.register('passportPhoto')}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-2xl border-0 bg-card/95 backdrop-blur">
      <CardHeader className="text-center pb-6">
        <div className="flex items-center justify-center gap-2 mb-4">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div key={i} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                i + 1 <= currentStep 
                  ? 'bg-primary text-primary-foreground' 
                  : 'bg-muted text-muted-foreground'
              }`}>
                {i + 1 < currentStep ? (
                  <CheckCircle2 className="w-5 h-5" />
                ) : (
                  <span className="text-sm font-medium">{i + 1}</span>
                )}
              </div>
              {i < totalSteps - 1 && (
                <div className={`w-12 h-1 mx-2 transition-all ${
                  i + 1 < currentStep ? 'bg-primary' : 'bg-muted'
                }`} />
              )}
            </div>
          ))}
        </div>
        <Progress value={progress} className="w-full h-2 mb-4" />
        <CardTitle className="text-3xl font-bold text-primary">
          Talent Pre-qualification Form
        </CardTitle>
        <CardDescription className="text-base">
          Step {currentStep} of {totalSteps} - Let's build your expert profile
        </CardDescription>
      </CardHeader>

      <CardContent className="px-8 pb-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            {renderStep()}

            <div className="flex justify-between pt-6 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </Button>

              {currentStep < totalSteps ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center gap-2"
                >
                  Next
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button
                  type="submit"
                  className="flex items-center gap-2 bg-primary hover:bg-primary/90"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Submit Application
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};