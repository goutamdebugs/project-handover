import transporter from "../../config/email.config";
import { handoverNotificationTemplate } from "../../utils/email.template";


class EmailService{
    async sendHandoverEmail(
    to:string,
    projectName:string,
    senderName:string,
    role:string,
      link: string,  
    meetingDate?:Date,
    notes?:string
):Promise<void>{
    try {
        const htmlContent = handoverNotificationTemplate(
            projectName,
            senderName,
            role,
            link,
            meetingDate,
            notes
        );

        const mailOptions = {
            from:'<no-reply@yourcompany.com>',
            to,
            subject : `[Action Required] Handover Assignment: ${projectName}`,
            html: htmlContent,
        }
        await transporter.sendMail(mailOptions);
        console.log(`handover mail sent successfully to ${to}`)
    } catch (error) {
        console.log(`Failed to send handover email to ${to}:`, error);
    }
}
}

export default new EmailService();