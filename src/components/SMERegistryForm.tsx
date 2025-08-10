import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Upload, User, Phone, Briefcase } from 'lucide-react';
import { uploadExpertPhotoToSupabase } from '@/lib/uploadExpertPhotoToSupabase';

export const SMERegistryForm = () => {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    phoneNumber: '',
    companyLogo: null as File | null,
  });
  const [submitting, setSubmitting] = useState(false);
  const [isLogoDragOver, setIsLogoDragOver] = useState(false);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleLogo = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const validTypes = ['.jpg', '.jpeg', '.png'];
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    if (validTypes.includes(fileExtension)) {
      setForm(prev => ({ ...prev, companyLogo: file }));
    } else {
      toast({ title: 'Invalid file type', description: 'Please upload a JPG or PNG image.', variant: 'destructive' });
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLogoDragOver(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLogoDragOver(false);
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsLogoDragOver(false);
    handleLogo(e.dataTransfer.files);
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!form.name || !form.companyName || !form.phoneNumber || !form.companyLogo) {
      toast({ title: 'Missing Information', description: 'Please fill all fields and upload a logo.', variant: 'destructive' });
      return;
    }
    setSubmitting(true);
    let logoUrl = '';
    try {
      logoUrl = await uploadExpertPhotoToSupabase(form.companyLogo);
    } catch (err: any) {
      toast({ title: 'Logo upload failed', description: err.message || 'Could not upload logo. Please try again.', variant: 'destructive' });
      setSubmitting(false);
      return;
    }
    const payload = {
      name: form.name,
      company_name: form.companyName,
      phone_number: form.phoneNumber,
      company_logo_url: logoUrl,
    };
    try {
      const response = await fetch('https://premium-promospace-production.up.railway.app/sme_registry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        let errorMsg = 'Registration failed. Please try again.';
        try {
          const errorData = await response.json();
          errorMsg = errorData.message || errorMsg;
        } catch (e) {
          const errorText = await response.text();
          if (errorText) errorMsg = errorText;
        }
        toast({ title: 'Registration Failed', description: errorMsg, variant: 'destructive' });
        setSubmitting(false);
        return;
      }
      toast({ title: 'Registration Successful!', description: 'Thank you for registering your SME.', });
      setForm({ name: '', companyName: '', phoneNumber: '', companyLogo: null });
      setSubmitting(false);
    } catch (error: any) {
      toast({ title: 'Registration Failed', description: error?.message || 'There was an error submitting your application. Please try again.', variant: 'destructive' });
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto shadow-2xl border-0 bg-card/95 backdrop-blur">
      <CardHeader className="text-center pb-6">
        <CardTitle className="text-3xl font-bold text-primary">
          SME Registration Form
        </CardTitle>
        <CardDescription className="text-base">
          Please fill in your company details below
        </CardDescription>
      </CardHeader>
      <CardContent className="px-8 pb-8">
        <form className="space-y-8" onSubmit={onSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label className="flex items-center gap-2">
                <User className="w-4 h-4" />
                Your Name *
              </Label>
              <Input
                name="name"
                placeholder="Enter your name"
                value={form.name}
                onChange={handleChange}
                className="h-12 mt-2"
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Briefcase className="w-4 h-4" />
                Company Name *
              </Label>
              <Input
                name="companyName"
                placeholder="Enter your company name"
                value={form.companyName}
                onChange={handleChange}
                className="h-12 mt-2"
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                Company Phone Number *
              </Label>
              <Input
                name="phoneNumber"
                placeholder="Enter company phone number"
                value={form.phoneNumber}
                onChange={handleChange}
                className="h-12 mt-2"
              />
            </div>
            <div>
              <Label className="flex items-center gap-2">
                <Upload className="w-4 h-4" />
                Company Logo *
              </Label>
              <div
                className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer ${isLogoDragOver ? 'border-primary bg-primary/5' : 'border-border hover:border-primary'}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => logoInputRef.current?.click()}
              >
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-2">
                  Click to upload or drag and drop your company logo
                </p>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG (Max 10MB)
                </p>
                <Input
                  ref={logoInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="hidden"
                  onChange={e => handleLogo(e.target.files)}
                />
                {form.companyLogo && (
                  <div className="mt-4 flex items-center justify-between bg-muted p-2 rounded-md">
                    <span className="text-sm">{form.companyLogo.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setForm(prev => ({ ...prev, companyLogo: null }))}
                      className="h-6 w-6 p-0"
                    >
                      Remove
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
          <div className="flex justify-end pt-6 border-t border-border">
            <Button
              type="submit"
              className="flex items-center gap-2 bg-primary hover:bg-primary/90"
              disabled={submitting}
            >
              Submit
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default SMERegistryForm;
