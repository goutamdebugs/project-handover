export const handoverNotificationTemplate = (
  projectName: string,
  senderName: string,
  role: string,
  link:string,
  meetingDate?: Date,
  notes?: string
): string => {
  return `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
      <h2 style="color: #0056b3;">Project Handover Notification</h2>
      <p>Hello,</p>
      <p>You have been assigned as the <strong>${role}</strong> for the handover of the project <strong>${projectName}</strong>.</p>
      <p><strong>Initiated By:</strong> ${senderName}</p>
      
      <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #0056b3; margin: 20px 0;">
        ${meetingDate ? `<p style="margin: 0 0 10px 0;"><strong>Meeting Date:</strong> ${new Date(meetingDate).toLocaleString()}</p>` : ""}
        ${notes ? `<p style="margin: 0;"><strong>Notes:</strong> ${notes}</p>` : `<p style="margin: 0;"><strong>Notes:</strong> N/A</p>`}
      </div>

      <p>Please log in to the dashboard to view full details and take the necessary actions.</p>
      <br/>
      <p>Best Regards,</p>
      <p><strong>Project Management System</strong></p>
    </div>
    <div style="text-align: center; margin: 30px 0;">
        <a href="${link}" 
           style="background-color: #0056b3; color: #ffffff; padding: 12px 24px; 
                  text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
          View Handover Details
        </a>
      </div>

      <p style="font-size: 12px; color: #666;">
        Or copy this link: <a href="${link}">${link}</a>
      </p>

      <p>Please log in to the dashboard to view full details and take the necessary actions.</p>
      <br/>
      <p>Best Regards,</p>
      <p><strong>Project Management System</strong></p>
    </div>
  `;
};