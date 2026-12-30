'use client';

import type React from 'react';
import { useEffect, useState } from 'react';
import emailjs from '@emailjs/browser';
import { ArrowUpRight, Send, Loader2, CheckCircle, XCircle } from 'lucide-react';
import { SectionHead } from '@/src/components/effects/section-head';
import { useI18n } from '@/src/components/i18n-provider';
import { sectionIds } from '@/src/constants/section-ids';
import { revealDelay } from '@/src/lib/reveal';
import { localeToHtmlLang } from '@/src/lib/i18n-config';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';

const EMAIL = 'davipetersondev173@gmail.com';
const PHONE = '+55 (92) 99258-4985';

// Campos em caixa, com borda e fundo próprios, para ficar claro onde se digita;
// no foco a borda fica laranja
const fieldClassName =
  'h-13 rounded-none border border-foreground/20 bg-background px-4 text-base shadow-none transition-[border-color,box-shadow] duration-300 placeholder:text-muted-foreground/60 hover:border-foreground/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/25 md:text-base dark:bg-background';

const labelClassName = 'text-sm font-semibold';

const infoRowClassName =
  'group flex min-h-20 items-center justify-between gap-6 border-b border-(--line) py-4 transition-[padding,color] duration-500 ease-out-expo hover:px-3 hover:text-primary-text';

export function ContactSection() {
  const { dictionary, locale } = useI18n();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [formStatus, setFormStatus] = useState<{
    message: string;
    type: 'success' | 'error';
  } | null>(null);

  useEffect(() => {
    if (formStatus) {
      const timer = setTimeout(() => {
        setFormStatus(null);
      }, 3000);

      return () => clearTimeout(timer);
    }
  }, [formStatus]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormStatus(null);
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setFormStatus(null);

    try {
      const timestamp = new Intl.DateTimeFormat(localeToHtmlLang[locale], {
        dateStyle: 'short',
        timeStyle: 'medium',
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      }).format(new Date());

      const result = await emailjs.send(
        process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!,
        process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!,
        {
          from_name: formData.name,
          from_email: formData.email,
          subject: formData.subject,
          message: formData.message,
          time: timestamp,
        },
        process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!
      );

      console.log(result.text);
      setFormStatus({
        message: dictionary.contact.form.success,
        type: 'success',
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
    } catch (error) {
      console.error(error);
      setFormStatus({
        message: dictionary.contact.form.error,
        type: 'error',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const infoRows = [
    { label: dictionary.contact.info.email, value: EMAIL, href: `mailto:${EMAIL}` },
    {
      label: dictionary.contact.info.phone,
      value: PHONE,
      href: `tel:${PHONE.replace(/[^+\d]/g, '')}`,
    },
    {
      label: dictionary.contact.info.location,
      value: dictionary.contact.info.locationValue,
      href: null,
    },
  ];

  return (
    <section id={sectionIds.contact} className="section-pad">
      <div className="shell">
        <SectionHead
          before={dictionary.contact.titleBefore}
          accent={dictionary.contact.titleAccent}
        />

        <div className="grid gap-x-16 gap-y-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <div data-reveal>
              <h3 className="font-display text-[clamp(1.75rem,3vw,2.75rem)] leading-none font-bold tracking-tight">
                {dictionary.contact.introTitle}
              </h3>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-muted-foreground">
                {dictionary.contact.introDescription}
              </p>
            </div>

            <ul className="mt-10 border-t border-(--line)">
              {infoRows.map(({ label, value, href }, index) => {
                const content = (
                  <>
                    <span className="min-w-0">
                      <span className="label block text-muted-foreground">{label}</span>
                      <span className="mt-1 block text-[clamp(1.05rem,1.7vw,1.4rem)] font-semibold tracking-tight break-words">
                        {value}
                      </span>
                    </span>
                    {href ? (
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-6 shrink-0 transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1"
                      />
                    ) : null}
                  </>
                );

                return (
                  <li key={label} data-reveal="left" style={revealDelay(index + 1, 110)}>
                    {href ? (
                      <a href={href} className={infoRowClassName}>
                        {content}
                      </a>
                    ) : (
                      <div className={infoRowClassName}>{content}</div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* O formulário fica em um painel próprio, separado das informações de contato */}
          <div
            data-reveal
            style={revealDelay(1, 120)}
            className="border border-t-2 border-(--line) border-t-primary bg-foreground/[0.04] p-[clamp(1.25rem,3vw,2.75rem)] lg:col-span-7"
          >
            <div className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center bg-primary text-primary-foreground"
              >
                <Send className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-2xl leading-tight font-bold tracking-tight">
                  {dictionary.contact.form.title}
                </h3>
                <p className="mt-1 max-w-lg text-muted-foreground">
                  {dictionary.contact.form.description}
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className={labelClassName}>
                    {dictionary.contact.form.name}
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder={dictionary.contact.form.namePlaceholder}
                    className={fieldClassName}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className={labelClassName}>
                    {dictionary.contact.form.email}
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder={dictionary.contact.form.emailPlaceholder}
                    className={fieldClassName}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject" className={labelClassName}>
                  {dictionary.contact.form.subject}
                </Label>
                <Input
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder={dictionary.contact.form.subjectPlaceholder}
                  className={fieldClassName}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className={labelClassName}>
                  {dictionary.contact.form.message}
                </Label>
                <Textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleChange}
                  placeholder={dictionary.contact.form.messagePlaceholder}
                  rows={5}
                  className={`${fieldClassName} h-auto min-h-36 resize-none py-3`}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary w-full justify-center"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    {dictionary.contact.form.sending}
                  </>
                ) : (
                  <>
                    {dictionary.contact.form.submit}
                    <Send aria-hidden="true" className="size-4" />
                  </>
                )}
              </button>

              {formStatus && (
                <div
                  role="status"
                  className={`flex items-center gap-2 p-3 text-sm ${
                    formStatus.type === 'success'
                      ? 'bg-green-100 text-green-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {formStatus.type === 'success' ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    <XCircle className="h-4 w-4" />
                  )}
                  {formStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
