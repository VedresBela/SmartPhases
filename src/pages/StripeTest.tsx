import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, CreditCard, ExternalLink } from 'lucide-react';

export default function StripeTest() {
  const [loading, setLoading] = useState<string | null>(null);

  // Ezeket a linkeket a Stripe Dashboard-on (Test mode-ban) kell majd legenerálnod
  // Termékek (Products) -> Fizetési link létrehozása (Create payment link)
  const stripeLinks = {
    starter: 'https://buy.stripe.com/test_placeholder_starter',
    business: 'https://buy.stripe.com/test_placeholder_business',
    enterprise: 'https://buy.stripe.com/test_placeholder_enterprise'
  };

  const packages = [
    { 
      id: 'starter', 
      name: 'Starter Plus', 
      credits: 250, 
      price: '19 990 Ft',
      link: stripeLinks.starter
    },
    { 
      id: 'business', 
      name: 'Business', 
      credits: 500, 
      price: '39 990 Ft',
      link: stripeLinks.business
    },
    { 
      id: 'enterprise', 
      name: 'Enterprise Pro', 
      credits: 1000, 
      price: '69 990 Ft',
      link: stripeLinks.enterprise
    },
  ];

  const handleCheckout = (pkgId: string, link: string) => {
    setLoading(pkgId);
    
    // Szimuláljuk a betöltést, majd átirányítjuk a felhasználót a Stripe-ra
    setTimeout(() => {
      // Éles környezetben itt történne az átirányítás:
      // window.location.href = link;
      
      alert(`Itt történne az átirányítás a Stripe fizetési oldalára:\n${link}\n\n(A teszt kedvéért most nem irányítunk át, mert a linkek még nem léteznek a Stripe fiókodban.)`);
      setLoading(null);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#F0EFED] p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-black text-[#24364C] mb-4">Stripe Integráció Teszt</h1>
          <p className="text-[#24364C]/70 max-w-2xl mx-auto">
            Ez az oldal bemutatja, hogyan működik a Stripe fizetési folyamat. 
            A gombokra kattintva a rendszer a Stripe biztonságos fizetési oldalára (Checkout) irányítaná a felhasználót.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {packages.map((pkg) => (
            <div key={pkg.id} className="bg-white rounded-lg p-8 shadow-sm border border-[#e2e8f0] flex flex-col">
              <h3 className="text-xl font-bold text-[#24364C] mb-2">{pkg.name}</h3>
              <div className="text-3xl font-black text-primary mb-6">{pkg.price}</div>
              
              <ul className="space-y-3 mb-8 flex-1">
                <li className="flex items-center gap-2 text-sm text-[#24364C]/80">
                  <Check className="w-4 h-4 text-green-500" />
                  {pkg.credits} kredit / hó
                </li>
                <li className="flex items-center gap-2 text-sm text-[#24364C]/80">
                  <Check className="w-4 h-4 text-green-500" />
                  Automatikus megújulás
                </li>
              </ul>

              <Button 
                onClick={() => handleCheckout(pkg.id, pkg.link)}
                disabled={loading === pkg.id}
                className="w-full rounded-lg py-6 font-bold flex items-center justify-center gap-2"
              >
                {loading === pkg.id ? (
                  'Átirányítás...'
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    Fizetés Stripe-pal
                    <ExternalLink className="w-3 h-3 ml-1 opacity-50" />
                  </>
                )}
              </Button>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-card rounded-lg p-6 border border-[#60A5FA]/20 bg-[#60A5FA]/5">
          <h4 className="font-bold text-[#60A5FA] mb-2">Hogyan tovább az élesítéshez?</h4>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>Lépj be a Stripe Dashboard-ba (kapcsold be a "Test mode"-ot a jobb felső sarokban).</li>
            <li>Hozd létre a 3 terméket (Products) a megfelelő árakkal.</li>
            <li>Készíts hozzájuk "Payment Link"-eket (Fizetési linkek).</li>
            <li>Másold be a linkeket a kódba (a <code>stripeLinks</code> objektumba).</li>
            <li>A Stripe-ban állítsd be, hogy sikeres fizetés után hova irányítson vissza (pl. <code>https://smartphases.hu/profile?success=true</code>).</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
