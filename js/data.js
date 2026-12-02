/*
 * Builder Cards · datos del juego
 * ---------------------------------------------------------------
 * Este es el único archivo que necesitas editar para cambiar el juego:
 *   SERVICES  → cada carta: [nombre, categoría, qué hace en pocas palabras]
 *   INVENTORY → cuántas copias físicas tienes de cada carta
 *   RESCUE    → cartas que se apartan (1 de cada una) para el caos del nivel 3
 *   RETOS     → los retos de cada nivel (l = nivel, t = título, s = historia,
 *               r = solución en orden, b = bonus, w = por qué, x = trampas)
 *   CHAOS     → cartas de caos del nivel 3 y qué carta las arregla
 * La presentación, el panel admin y el modo práctica leen todo de aquí.
 * Cuántos equipos alcanza cada reto se calcula solo con INVENTORY.
 */
(function(){
const CATEGORIES={"compute": ["Cómputo", "#ed7100"], "storage": ["Almacenamiento", "#7aa116"], "db": ["Bases de datos", "#c925d1"], "net": ["Redes", "#8c4fff"], "sec": ["Seguridad", "#dd344c"], "integ": ["Integración", "#e7157b"], "ai": ["IA", "#01a88d"], "analytics": ["Analítica", "#3f48cc"], "mgmt": ["Gestión", "#b0084d"], "media": ["Medios", "#2e73b8"], "onprem": ["On-premises", "#7d8597"]};
const SERVICES={
  "s3":["Amazon S3", "storage", "guarda archivos"],
  "efs":["Amazon EFS", "storage", "archivos compartidos"],
  "ec2":["Amazon EC2", "compute", "servidores"],
  "lambda":["AWS Lambda", "compute", "código sin servidores"],
  "asg":["EC2 Auto Scaling", "compute", "sube y baja servidores"],
  "ecs":["Amazon ECS", "compute", "orquesta contenedores"],
  "fargate":["AWS Fargate", "compute", "contenedores sin servidores"],
  "eks":["Amazon EKS", "compute", "Kubernetes"],
  "dynamo":["Amazon DynamoDB", "db", "base NoSQL"],
  "rds":["Amazon RDS", "db", "base relacional"],
  "aurora":["Amazon Aurora", "db", "base que no se cae"],
  "cache":["Amazon ElastiCache", "db", "caché en memoria"],
  "apigw":["Amazon API Gateway", "net", "puerta de la API"],
  "r53":["Amazon Route 53", "net", "el dominio"],
  "cf":["Amazon CloudFront", "net", "entrega rápido"],
  "elb":["Elastic Load Balancing", "net", "reparte el tráfico"],
  "vpc":["Amazon VPC", "net", "red privada"],
  "sns":["Amazon SNS", "integ", "notificaciones"],
  "sqs":["Amazon SQS", "integ", "cola de mensajes"],
  "eb":["Amazon EventBridge", "integ", "bus de eventos"],
  "sfn":["AWS Step Functions", "integ", "flujos paso a paso"],
  "kds":["Kinesis Data Streams", "analytics", "datos en tiempo real"],
  "firehose":["Amazon Data Firehose", "analytics", "lleva los datos"],
  "athena":["Amazon Athena", "analytics", "SQL sobre S3"],
  "redshift":["Amazon Redshift", "analytics", "bodega de datos"],
  "opensearch":["Amazon OpenSearch Service", "analytics", "buscador"],
  "cw":["Amazon CloudWatch", "mgmt", "métricas y alarmas"],
  "cfn":["AWS CloudFormation", "mgmt", "infraestructura como código"],
  "cdk":["AWS CDK", "mgmt", "infra en tu lenguaje"],
  "ssm":["AWS Systems Manager", "mgmt", "administra servidores"],
  "wat":["Well-Architected Tool", "mgmt", "revisa tu arquitectura"],
  "cfm":["Cloud Financial Management", "mgmt", "controla costos"],
  "marketplace":["AWS Marketplace", "mgmt", "software listo"],
  "codecatalyst":["Amazon CodeCatalyst", "mgmt", "equipo de desarrollo"],
  "iam":["AWS IAM", "sec", "permisos"],
  "bm":["Bare metal host", "onprem", "servidor físico"],
  "vm":["Virtual machine", "onprem", "máquina virtual"],
  "dbserver":["Database server", "onprem", "base de datos local"],
  "san":["SAN", "onprem", "discos del datacenter"],
  "docstore":["Document store", "onprem", "documentos locales"],
  "netop":["Networking", "onprem", "red del datacenter"],
  "dwop":["Data warehouse", "onprem", "bodega local"],
  "idp":["Corporate identity provider", "onprem", "login corporativo"]
};
const INVENTORY={"s3": 4, "ec2": 8, "marketplace": 2, "efs": 2, "elb": 2, "lambda": 6, "fargate": 2, "ecs": 2, "eks": 2, "sns": 3, "sqs": 3, "eb": 2, "r53": 2, "rds": 2, "aurora": 2, "apigw": 2, "dynamo": 3, "kds": 2, "firehose": 2, "cw": 2, "iam": 3, "athena": 2, "sfn": 2, "cf": 2, "vpc": 2, "cache": 2, "redshift": 2, "codecatalyst": 2, "opensearch": 2, "wat": 2, "cfm": 2, "asg": 2, "cfn": 4, "ssm": 1, "cdk": 4, "bm": 3, "docstore": 1, "netop": 1, "dwop": 2, "san": 1, "idp": 1, "vm": 1, "dbserver": 1};
const RESCUE=["asg", "sqs", "cw", "iam", "cfm", "cfn", "ssm"];
const RETOS=[
  {"l": 1, "t": "Álbum del photobooth", "s": "Cada foto del photobooth se guarda, una función sin servidores registra en una base clave-valor quién la subió, y a esa persona le llega un aviso de que ya está en el álbum.", "r": ["s3", "lambda", "dynamo", "sns"], "b": ["cw"], "w": "La foto llega a S3, eso dispara una Lambda que guarda en DynamoDB quién la subió y publica en SNS el aviso al asistente.", "x": ["rds", "efs", "ec2", "kds", "athena", "sqs"]},
  {"l": 1, "t": "Pedidos sin perder ninguno", "s": "En el almuerzo llegan cientos de pedidos de golpe: deben hacer fila sin perderse, procesarse sin administrar servidores con permisos mínimos, guardarse y confirmarse al cliente.", "r": ["sqs", "lambda", "iam", "dynamo", "sns"], "b": ["cw"], "w": "SQS absorbe el pico sin perder pedidos, Lambda los procesa con un rol de IAM que solo puede escribir en su tabla de DynamoDB, y SNS confirma al cliente.", "x": ["kds", "eb", "rds", "ec2", "sfn", "firehose"]},
  {"l": 1, "t": "Servidor del evento con un clic", "s": "El servidor del evento se describe en TypeScript, se crea idéntico cada vez, tiene solo los permisos que necesita y guarda sus logs en un bucket.", "r": ["cdk", "cfn", "iam", "ec2", "s3"], "b": ["cw"], "w": "CDK permite escribir la infraestructura en TypeScript, la sintetiza en una plantilla de CloudFormation que crea el EC2 con un rol de IAM mínimo, y los logs van a S3.", "x": ["lambda", "efs", "codecatalyst", "marketplace", "wat", "vpc"]},
  {"l": 1, "t": "Un aviso, tres sistemas", "s": "Cuando empieza el keynote, un solo aviso debe llegar a tres sistemas distintos; cada uno lo recibe sin perderlo, lo procesa a su ritmo y guarda el resultado.", "r": ["sns", "sqs", "lambda", "dynamo"], "b": ["cw"], "w": "Patrón fan-out: SNS publica el aviso a varias colas SQS, cada cola se procesa con Lambda a su propio ritmo y el resultado queda en DynamoDB.", "x": ["eb", "kds", "sfn", "ec2", "rds", "firehose"]},
  {"l": 2, "t": "Pedidos de la Expo con recibo", "s": "Los pedidos entran a una cola, una función sin servidores los procesa con permisos mínimos, guarda el pedido en una base clave-valor, deja el recibo en PDF y confirma al cliente.", "r": ["sqs", "lambda", "iam", "dynamo", "s3", "sns"], "b": ["cw"], "w": "SQS recibe los pedidos sin perder ninguno, Lambda los procesa con un rol de IAM mínimo, DynamoDB guarda el pedido, S3 el recibo en PDF y SNS confirma al cliente.", "x": ["kds", "rds", "eb", "ec2", "efs", "apigw"]},
  {"l": 2, "t": "La app de registro se despliega sola", "s": "Todo en código: un servidor para la app, una función que genera el QR de cada badge, un bucket para guardarlos y permisos mínimos para cada pieza.", "r": ["cdk", "cfn", "iam", "ec2", "lambda", "s3"], "b": ["cw"], "w": "CDK define todo y CloudFormation lo despliega: EC2 corre la app, Lambda genera los QR, S3 los guarda e IAM da a cada pieza solo lo que necesita.", "x": ["codecatalyst", "efs", "vpc", "marketplace", "rds", "dynamo"]},
  {"l": 2, "t": "Primer día de re:Invent", "s": "60.000 personas entran a la vez por el dominio del evento: el contenido estático sale desde el borde, los servidores crecen solos, las consultas repetidas no tocan la base y la base resiste la caída de una zona.", "r": ["r53", "cf", "elb", "asg", "ec2", "cache", "aurora"], "b": ["cw"], "w": "Route 53 y CloudFront reciben a todos, el balanceador reparte entre instancias EC2 que Auto Scaling agrega según la demanda, ElastiCache evita golpear la base y Aurora replica entre zonas.", "x": ["lambda", "rds", "ecs", "apigw", "vpc", "efs"]},
  {"l": 2, "t": "App en contenedores", "s": "La app ya está en contenedores Docker. No quieren administrar servidores ni Kubernetes, necesitan reparto de tráfico, una base relacional con réplicas y una caché para las sesiones.", "r": ["r53", "elb", "ecs", "fargate", "aurora", "cache"], "b": ["cw"], "w": "Route 53 apunta al balanceador, ECS orquesta los contenedores sobre Fargate (sin servidores y sin Kubernetes), Aurora replica la base y ElastiCache guarda las sesiones.", "x": ["eks", "ec2", "apigw", "dynamo", "efs", "asg"]},
  {"l": 2, "t": "Contador de asistentes en vivo", "s": "Cada entrada a una charla llega como un flujo en tiempo real: hay que actualizar un contador en vivo y, además, guardar todo para consultarlo con SQL al final.", "r": ["kds", "lambda", "dynamo", "firehose", "s3", "athena"], "b": ["cw"], "w": "Kinesis Data Streams recibe las entradas; una Lambda actualiza el contador en DynamoDB y, en paralelo, Firehose lleva todo a S3 para consultarlo con Athena.", "x": ["sqs", "sns", "redshift", "rds", "opensearch", "eb"]},
  {"l": 2, "t": "Migrar el datacenter del evento", "s": "El datacenter tiene un servidor físico, una base de datos y un SAN. Todo pasa a AWS en una red privada, con varios servidores que crecen solos y discos compartidos entre ellos.", "r": ["vpc", "elb", "asg", "ec2", "rds", "efs"], "b": ["cw"], "w": "La VPC es la red privada, el balanceador reparte entre EC2 con Auto Scaling (adiós servidor físico), RDS reemplaza la base local y EFS al SAN como disco compartido.", "x": ["s3", "dynamo", "aurora", "lambda", "cf", "fargate"]},
  {"l": 3, "t": "El backend de re:Invent, todo en código", "s": "El backend completo vive en código y se despliega solo: funciones sin servidores, una base clave-valor, archivos y avisos a los usuarios.", "r": ["cdk", "cfn", "lambda", "dynamo", "s3", "sns"], "b": ["cw"], "w": "CDK y CloudFormation crean todo; Lambda corre la lógica, DynamoDB guarda los datos, S3 los archivos y SNS avisa a los usuarios.", "x": ["ec2", "rds", "apigw", "eb", "sqs", "efs"]},
  {"l": 3, "t": "Una sala, un servidor", "s": "Cada sala tiene su propio servidor creado desde código; al terminar la charla la grabación queda guardada y eso dispara un aviso automático.", "r": ["cdk", "cfn", "ec2", "s3", "lambda", "sns"], "b": ["cw"], "w": "CDK y CloudFormation crean un EC2 por sala; la grabación va a S3, el nuevo objeto dispara una Lambda y esta avisa por SNS.", "x": ["ecs", "fargate", "efs", "rds", "dynamo", "eb"]},
  {"l": 3, "t": "Las Vegas se queda sin luz", "s": "La app debe seguir viva si se cae una región entera: el DNS cambia de región solo, el contenido sale desde el borde, la base se replica entre regiones y los archivos tienen copia.", "r": ["r53", "cf", "elb", "ec2", "aurora", "s3"], "b": ["cw"], "w": "Route 53 hace failover a la región viva, CloudFront entrega desde el borde, el balanceador reparte entre EC2, Aurora Global replica la base y S3 replica los archivos.", "x": ["rds", "cache", "lambda", "vpc", "ecs", "dynamo"]},
  {"l": 3, "t": "Microservicios con Kubernetes", "s": "Registro, agenda y pagos son microservicios en Kubernetes administrado sobre servidores propios, detrás de un dominio, con caché compartida y base relacional que resiste fallas.", "r": ["r53", "elb", "eks", "ec2", "cache", "aurora"], "b": ["cw"], "w": "Route 53 y el balanceador reciben el tráfico, EKS orquesta los microservicios sobre nodos EC2, ElastiCache es la caché compartida y Aurora la base resistente.", "x": ["ecs", "fargate", "rds", "dynamo", "lambda", "apigw"]},
  {"l": 3, "t": "Los datos de todo re:Invent", "s": "Datos de todas las charlas en tiempo real: se guardan baratos, se consultan con SQL al momento, se cargan en una bodega para reportes gigantes y además se pueden buscar por texto.", "r": ["kds", "firehose", "s3", "athena", "redshift", "opensearch"], "b": ["cw"], "w": "Kinesis recibe en vivo, Firehose entrega a S3 (y a OpenSearch para buscar), Athena consulta sobre S3 y Redshift es la bodega para los reportes.", "x": ["sqs", "rds", "dynamo", "lambda", "eb", "cache"]},
  {"l": 3, "t": "Flujo de aprobación de patrocinios", "s": "Una API recibe la solicitud de patrocinio; un evento arranca un flujo de varios pasos que espera la aprobación humana, guarda el estado y avisa el resultado.", "r": ["apigw", "eb", "sfn", "lambda", "dynamo", "sns"], "b": ["cw"], "w": "API Gateway recibe la solicitud, EventBridge dispara Step Functions, que coordina los pasos y la espera de aprobación con Lambda, guarda el estado en DynamoDB y avisa por SNS.", "x": ["sqs", "kds", "ec2", "rds", "codecatalyst", "cf"]}
];
const CHAOS=[
  ["Se cayó un servidor en plena charla", ["asg"]],
  ["Todo el mundo entró al mismo tiempo", ["sqs", "asg"]],
  ["Algo falla y nadie sabe qué", ["cw"]],
  ["Un pasante tiene permisos de administrador", ["iam"]],
  ["La factura de AWS se disparó", ["cfm"]],
  ["Un servidor se configuró a mano y nadie lo puede repetir", ["cfn", "ssm"]],
  ["Nadie sabe qué servidores están desactualizados", ["ssm", "cw"]]
];
const LEVELS={1:['Nivel 1 · Despegue','#2bd4a8',300],2:['Nivel 2 · Constructor','#ffa31a',420],3:['Nivel 3 · Arquitecto','#ff5bd0',300]};
const ICON={onprem:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="16" height="6" rx="1.5"/><path d="M8 7h.01M8 17h.01"/></svg>',compute:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>',storage:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M4 6h16l-2 14H6L4 6z"/><ellipse cx="12" cy="6" rx="8" ry="2.5"/></svg>',db:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><ellipse cx="12" cy="5.5" rx="7" ry="2.5"/><path d="M5 5.5v13c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-13M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/></svg>',net:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 2.5 14.4 0 17M12 3.5c-2.5 2.6-2.5 14.4 0 17"/></svg>',sec:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8.3-7 10-4-1.7-7-5.5-7-10V6l7-3z"/><path d="M9 12l2 2 4-4" stroke-linecap="round"/></svg>',integ:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',ai:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><path d="M12 3l2 5.5L19.5 10.5 14 12.5 12 18l-2-5.5L4.5 10.5 10 8.5z"/><path d="M18.5 16l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',analytics:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M4 20h16M7 16v-5M12 16V6M17 16v-8"/></svg>',mgmt:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"><path d="M4 16a8 8 0 1 1 16 0"/><path d="M12 16l4-5"/><circle cx="12" cy="16" r="1.4" fill="#fff"/></svg>',media:'<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10 9.5v5l4.5-2.5z" fill="#fff"/></svg>'};

// Cuántos equipos alcanza un reto con tus cartas (máximo 3)
const maxTeams=r=>Math.min(3,...r.r.map(k=>(INVENTORY[k]||0)-(r.l===3&&RESCUE.includes(k)?1:0)));
RETOS.forEach(r=>{r.m=maxTeams(r)});
const S={},SN={},GS={},GCC={};
Object.entries(SERVICES).forEach(([k,v])=>{SN[k]=v[0];S[k]=v[1];GS[k]=v});
Object.entries(CATEGORIES).forEach(([k,v])=>{GCC[k]=v[1]});
window.BCD={CATEGORIES,SERVICES,INVENTORY,RESCUE,RETOS,CHAOS,LEVELS,ICON,maxTeams,
  C:CATEGORIES,S,SN,GS,GCC,INV:INVENTORY,RESC:RESCUE,R:RETOS,GR:RETOS,GX:CHAOS,X:CHAOS.map(c=>c[0]),
  WHY:Object.fromEntries(RETOS.map(r=>[r.t,r.w]))};
})();
