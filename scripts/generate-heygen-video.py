"""
Script pour générer une vidéo HeyGen personnalisée pour un prospect.

Usage:
  python generate-heygen-video.py avex-montpellier
  python generate-heygen-video.py --all
  python generate-heygen-video.py --company "AVEX" --job "assistant juridique" --salary "1930" --savings "33000"
"""

import json
import subprocess
import time
import sys
import os

HEYGEN_KEY = os.environ.get("HEYGEN_API_KEY", "")
AIRTABLE_PAT = os.environ.get("AIRTABLE_PAT", "")
AIRTABLE_BASE = "appNFWDImYUT2bGsk"

# Avatar config — Smiling podcaster in black sweater (talking_photo + expressive)
AVATAR_CONFIG = {
    "type": "talking_photo",
    "talking_photo_id": "3235abf4abd545bab3725f08fb53e232",
    "talking_style": "expressive"
}

# Voix française naturelle
VOICE_ID = "51ce3a14b89947bcb6c13d5e5062331a"  # Antoine - Natural

OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "assets")


def generate_script(company, job_title, salary, savings, automations=None):
    """Génère le script personnalisé pour le prospect."""
    tasks_text = ""
    if automations and len(automations) > 0:
        task_names = [a.get("task", "") for a in automations[:4]]
        if len(task_names) == 1:
            tasks_text = task_names[0]
        elif len(task_names) == 2:
            tasks_text = f"{task_names[0]} et {task_names[1]}"
        else:
            tasks_text = ", ".join(task_names[:-1]) + f", et {task_names[-1]}"

    total_hours = 0
    if automations:
        for a in automations:
            saving = a.get("saving", "")
            import re
            m = re.search(r"(\d+)", saving)
            if m:
                total_hours += int(m.group(1))

    script = f"""Bonjour ! Je suis Joph Smith, consultant en automatisation IA pour les entreprises. """
    script += f"""J'ai analysé votre entreprise {company} et votre offre de {job_title} à {salary} euros par mois. """
    script += f"""Bonne nouvelle : j'ai identifié des tâches entièrement automatisables par l'intelligence artificielle. """

    if tasks_text:
        script += f"""Notamment : {tasks_text}. """

    if total_hours > 0:
        script += f"""Résultat : plus de {total_hours} heures par semaine récupérées, """
    else:
        script += f"""Résultat : des dizaines d'heures par semaine récupérées, """

    script += f"""soit une économie de plus de {savings} euros par an. """
    script += f"""Scrollez cette page pour voir nos agents Bojob en action sur vos propres tâches. """
    script += f"""Et si vous voulez en discuter, réservez un créneau de 15 minutes avec moi. C'est gratuit et sans engagement."""

    return script


def create_video(script):
    """Appelle l'API HeyGen pour générer la vidéo."""
    body = {
        "video_inputs": [{
            "character": AVATAR_CONFIG,
            "voice": {
                "type": "text",
                "input_text": script,
                "voice_id": VOICE_ID
            }
        }],
        "dimension": {"width": 720, "height": 720}
    }

    result = subprocess.run(["curl", "-s", "-X", "POST",
        "https://api.heygen.com/v2/video/generate",
        "-H", f"X-Api-Key: {HEYGEN_KEY}",
        "-H", "Content-Type: application/json",
        "-d", json.dumps(body)], capture_output=True, text=True)

    data = json.loads(result.stdout)
    if data.get("error"):
        print(f"  ERREUR: {data['error']}")
        return None
    return data["data"]["video_id"]


def wait_and_download(video_id, output_path):
    """Attend que la vidéo soit prête et la télécharge."""
    print(f"  En attente de la vidéo {video_id}...")
    for attempt in range(30):  # Max 5 minutes
        time.sleep(10)
        result = subprocess.run(["curl", "-s",
            f"https://api.heygen.com/v1/video_status.get?video_id={video_id}",
            "-H", f"X-Api-Key: {HEYGEN_KEY}"], capture_output=True, text=True)

        data = json.loads(result.stdout)
        d = data.get("data", {})
        status = d.get("status", "")

        if status == "completed":
            url = d.get("video_url", "")
            duration = d.get("duration", "?")
            print(f"  Vidéo prête ! Durée: {duration}s")
            subprocess.run(["curl", "-s", "-L", "-o", output_path, url])
            size = os.path.getsize(output_path)
            print(f"  Téléchargée: {output_path} ({round(size/1024/1024, 1)}MB)")
            return True
        elif status == "failed":
            print(f"  ÉCHEC de la génération")
            return False
        else:
            print(f"  ... {status} (tentative {attempt+1}/30)")

    print("  TIMEOUT - la vidéo n'a pas été générée en 5 minutes")
    return False


def get_prospect_data(prospect_id):
    """Récupère les données du prospect depuis Airtable."""
    result = subprocess.run(["curl", "-s",
        f"https://api.airtable.com/v0/{AIRTABLE_BASE}/Prospects?filterByFormula={{prospectId}}=\"{prospect_id}\"",
        "-H", f"Authorization: Bearer {AIRTABLE_PAT}"], capture_output=True, text=True)

    data = json.loads(result.stdout)
    records = data.get("records", [])
    if not records:
        return None

    fields = records[0]["fields"]
    analysis = {}
    try:
        analysis = json.loads(fields.get("analysisJson", "{}"))
    except:
        pass

    # Parse salary
    salary_raw = fields.get("salary", "")
    import re
    m = re.search(r"(\d[\d\s]*)", salary_raw)
    salary_num = int(m.group(1).replace(" ", "")) if m else 2000
    if salary_num > 12000:
        salary_monthly = round(salary_num / 12)
    else:
        salary_monthly = salary_num

    annual = salary_monthly * 12
    savings = round(annual * 1.42 + 6000 - 5880)

    return {
        "prospectId": prospect_id,
        "company": fields.get("company", ""),
        "jobTitle": fields.get("jobTitle", ""),
        "salary": str(salary_monthly),
        "savings": str(savings),
        "automations": analysis.get("automations", [])
    }


def process_prospect(prospect_id):
    """Traite un prospect complet."""
    print(f"\n{'='*50}")
    print(f"Prospect: {prospect_id}")
    print(f"{'='*50}")

    output_path = os.path.join(OUTPUT_DIR, f"{prospect_id}_heygen.mp4")
    if os.path.exists(output_path):
        print(f"  Vidéo déjà existante: {output_path}")
        return True

    data = get_prospect_data(prospect_id)
    if not data:
        print(f"  Prospect non trouvé dans Airtable")
        return False

    print(f"  Entreprise: {data['company']}")
    print(f"  Poste: {data['jobTitle']}")
    print(f"  Salaire: {data['salary']}€/mois")
    print(f"  Économie: {data['savings']}€/an")

    script = generate_script(
        data["company"], data["jobTitle"], data["salary"],
        data["savings"], data["automations"]
    )
    print(f"  Script: {script[:100]}...")

    video_id = create_video(script)
    if not video_id:
        return False

    return wait_and_download(video_id, output_path)


def process_all():
    """Traite tous les prospects."""
    result = subprocess.run(["curl", "-s",
        f"https://api.airtable.com/v0/{AIRTABLE_BASE}/Prospects?maxRecords=100",
        "-H", f"Authorization: Bearer {AIRTABLE_PAT}"], capture_output=True, text=True)

    data = json.loads(result.stdout)
    records = data.get("records", [])
    print(f"Total prospects: {len(records)}")

    success = 0
    for rec in records:
        pid = rec["fields"].get("prospectId", "")
        if pid:
            if process_prospect(pid):
                success += 1

    print(f"\n{'='*50}")
    print(f"Terminé ! {success}/{len(records)} vidéos générées.")


if __name__ == "__main__":
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    if sys.argv[1] == "--all":
        process_all()
    elif sys.argv[1] == "--company":
        company = sys.argv[2] if len(sys.argv) > 2 else "Votre Entreprise"
        job = sys.argv[4] if len(sys.argv) > 4 else "assistant"
        salary = sys.argv[6] if len(sys.argv) > 6 else "2000"
        savings = sys.argv[8] if len(sys.argv) > 8 else "30000"
        script = generate_script(company, job, salary, savings)
        print(f"Script: {script}")
        vid = create_video(script)
        if vid:
            wait_and_download(vid, os.path.join(OUTPUT_DIR, "custom_heygen.mp4"))
    else:
        process_prospect(sys.argv[1])
