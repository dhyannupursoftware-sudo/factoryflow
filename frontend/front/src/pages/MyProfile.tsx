import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Mail, Calendar, Phone, Award, Building } from 'lucide-react';

export const MyProfile: React.FC = () => {
  const { user } = useAuth();

  const downloadQR = () => {
    const svgElement = document.getElementById('my-profile-qr-svg');
    if (!svgElement || !user?.employee) return;
    
    const svgString = new XMLSerializer().serializeToString(svgElement);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 300;
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 300, 300);
        ctx.drawImage(img, 0, 0);
        
        const a = document.createElement('a');
        a.download = `QR_${user?.employee?.employee_code || 'BADGE'}.png`;
        a.href = canvas.toDataURL('image/png');
        a.click();
      }
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(svgString);
  };

  return (
    <div className="space-y-6 text-left animate-fade-in-up">
      {/* Title */}
      <div>
        <h2 className="text-2xl font-bold font-display text-white">My Profile</h2>
        <p className="text-slate-400 text-xs mt-1">Review contractual details and access your gate QR badge</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Card & Details */}
        <div className="md:col-span-2 space-y-6">
          <Card className="flex flex-col sm:flex-row items-center gap-6 relative overflow-hidden bg-slate-900/40">
            <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 blur-2xl pointer-events-none rounded-full" />
            
            {user?.employee?.photo ? (
              <img
                src={user.employee.photo}
                alt={user.name}
                className="w-24 h-24 rounded-2xl object-cover border border-white/10 shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-2xl bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-white text-3xl shrink-0">
                {user?.name.charAt(0)}
              </div>
            )}
            
            <div className="text-center sm:text-left space-y-1.5">
              <h3 className="text-xl font-bold text-white font-display leading-tight">{user?.name}</h3>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {user?.employee?.designation || 'Staff'}
              </span>
              <p className="text-slate-400 text-xs mt-1">SaaS Access Tier: {user?.role}</p>
            </div>
          </Card>

          {/* Details list */}
          <Card>
            <h4 className="text-sm font-bold font-display text-white mb-6 uppercase tracking-wider border-b border-white/5 pb-2.5 flex items-center gap-2">
              <Award className="w-4.5 h-4.5 text-blue-400" />
              Contract Parameters
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="flex items-center gap-3">
                <Building className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Department</span>
                  <span className="font-semibold text-slate-200 mt-0.5 block">{user?.employee?.department}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Work Email</span>
                  <span className="font-semibold text-slate-200 mt-0.5 block select-all">{user?.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Phone contact</span>
                  <span className="font-semibold text-slate-200 mt-0.5 block">{user?.employee?.phone || 'N/A'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Calendar className="w-5 h-5 text-slate-500 shrink-0" />
                <div>
                  <span className="block text-[10px] text-slate-500 uppercase font-bold tracking-wider">Joining Date</span>
                  <span className="font-semibold text-slate-200 mt-0.5 block">
                    {user?.employee?.joining_date ? new Date(user.employee.joining_date).toLocaleDateString() : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </Card>
        </div>

        {/* QR Code Column */}
        <Card className="flex flex-col items-center justify-center text-center p-6 bg-slate-900/40 border border-white/5 shadow-2xl">
          <h4 className="text-sm font-bold font-display text-white mb-6 flex items-center gap-2">
            Gate Pass ID Code
          </h4>

          <div className="p-5 bg-white rounded-2xl shadow-2xl flex items-center justify-center border border-white">
            {user?.employee?.employee_code ? (
              <QRCodeSVG
                id="my-profile-qr-svg"
                value={user.employee.employee_code}
                size={180}
                level="H"
                includeMargin
              />
            ) : (
              <div className="h-40 w-40 flex items-center justify-center text-slate-400">No profile code.</div>
            )}
          </div>

          <div className="mt-5 py-1 px-4 bg-slate-950 border border-white/5 text-cyan-400 font-mono rounded-lg text-sm font-bold shadow-inner">
            {user?.employee?.employee_code}
          </div>

          <Button
            variant="primary"
            onClick={downloadQR}
            glow
            className="w-full flex items-center justify-center gap-2 mt-6"
          >
            <Download className="w-4.5 h-4.5" />
            Download Gate Badge
          </Button>
        </Card>

      </div>
    </div>
  );
};
