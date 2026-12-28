import bpy, math
from pathlib import Path
from mathutils import Vector
D=Path(__file__).resolve().parents[1]/'assets'
def clear():
 bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
 for m in list(bpy.data.materials):bpy.data.materials.remove(m)
def material(n,c,rough=.64,metal=0,em=0):
 m=bpy.data.materials.new(n);m.diffuse_color=(*c,1);m.use_nodes=True;p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*c,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metal;p.inputs['Emission Color'].default_value=(*c,1);p.inputs['Emission Strength'].default_value=em;return m
def box(n,loc,dim,mat,bevel=.035,parent=None,bone=None,rot=None):
 bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name='Mesh_'+n;o.dimensions=dim
 bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);o.data.materials.append(mat)
 if bevel:
  b=o.modifiers.new('soft corners','BEVEL');b.width=bevel;b.segments=4;bpy.ops.object.modifier_apply(modifier=b.name)
  for poly in o.data.polygons:poly.use_smooth=True
  wn=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL');wn.keep_sharp=True;bpy.ops.object.modifier_apply(modifier=wn.name)
 if rot:o.rotation_euler=rot
 if parent:
  if bone:
   g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');mod=o.modifiers.new('Rigid skin','ARMATURE');mod.object=parent;o.parent=parent
  else:
   bpy.context.view_layer.update();world=o.matrix_world.copy();o.parent=parent;o.matrix_world=world
 return o
def cyl(n,loc,r,depth,ma,axis='Z',parent=None,verts=16):
 bpy.ops.mesh.primitive_cylinder_add(vertices=verts,radius=r,depth=depth,location=loc)
 o=bpy.context.object;o.name=n;o.data.materials.append(ma)
 if axis=='X':o.rotation_euler.y=math.pi/2
 if axis=='Y':o.rotation_euler.x=math.pi/2
 if parent:
  bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w
 return o
def empty(n,loc,parent=None):
 o=bpy.data.objects.new(n,None);bpy.context.collection.objects.link(o);o.location=loc
 if parent:
  bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w
 return o
def export(n):
 bpy.ops.wm.save_as_mainfile(filepath=str(D/(n+'.blend')))
 bpy.ops.export_scene.gltf(filepath=str(D/(n+'.glb')),export_format='GLB',export_yup=True,export_animations=False)
def bind(o,rig,bone):
 g=o.vertex_groups.new(name=bone);g.add(list(range(len(o.data.vertices))),1,'REPLACE');mod=o.modifiers.new('Rigid skin','ARMATURE');mod.object=rig;o.parent=rig
def oval(n,loc,dim,ma,r,bone):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.name='Mesh_'+n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 o.data.materials.append(ma)
 for poly in o.data.polygons:poly.use_smooth=True
 bind(o,r,bone);return o
def lock(n,points,widths,depths,ma,r):
 # sculpted tapered hair volume with an elliptical section; overlapping locks make the silhouette layered
 verts=[];faces=[];N=22;K=12
 A,B,C,D=[Vector(v) for v in points]
 for i in range(N+1):
  t=i/N;u=1-t;v=u**3*A+3*u*u*t*B+3*u*t*t*C+t**3*D
  tangent=(3*u*u*(B-A)+6*u*t*(C-B)+3*t*t*(D-C)).normalized()
  axis=Vector((0,-1,0));side=tangent.cross(axis).normalized();normal=side.cross(tangent).normalized()
  k=min(2,int(t*3));f=t*3-k
  w=widths[k]*(1-f)+widths[k+1]*f;d=depths[k]*(1-f)+depths[k+1]*f
  for j in range(K):
   theta=j*2*math.pi/K;verts.append(v+side*(w*math.cos(theta))+normal*(d*math.sin(theta)))
 for i in range(N):
  for j in range(K):faces.append((i*K+j,i*K+(j+1)%K,(i+1)*K+(j+1)%K,(i+1)*K+j))
 faces.extend([tuple(range(K-1,-1,-1)),tuple(N*K+j for j in range(K))])
 mesh=bpy.data.meshes.new(n);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Mesh_'+n,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
 for poly in mesh.polygons:poly.use_smooth=True
 bind(o,r,'Head');return o

def soft_limb(name,x,rings,joint,upper,lower,ma,rig):
 # One rounded-square tube, with continuously blended weights through the elbow/knee.
 K=16;verts=[];faces=[]
 for z,rx,ry in rings:
  for j in range(K):
   a=2*math.pi*j/K;co=math.cos(a);si=math.sin(a)
   verts.append((x+rx*math.copysign(abs(co)**.58,co),ry*math.copysign(abs(si)**.58,si),z))
 for i in range(len(rings)-1):
  for j in range(K):faces.append((i*K+j,(i+1)*K+j,(i+1)*K+(j+1)%K,i*K+(j+1)%K))
 faces.append(tuple(range(K)));faces.append(tuple((len(rings)-1)*K+j for j in reversed(range(K))))
 mesh=bpy.data.meshes.new(name);mesh.from_pydata(verts,[],faces);mesh.update();o=bpy.data.objects.new('Mesh_'+name,mesh);bpy.context.collection.objects.link(o);o.data.materials.append(ma)
 for f in mesh.polygons:f.use_smooth=True
 g1=o.vertex_groups.new(name=upper);g2=o.vertex_groups.new(name=lower)
 for i,(z,rx,ry) in enumerate(rings):
  f=max(0,min(1,(joint+.11-z)/.22));f=f*f*(3-2*f);ids=list(range(i*K,(i+1)*K))
  if f<1:g1.add(ids,1-f,'REPLACE')
  if f>0:g2.add(ids,f,'REPLACE')
 mod=o.modifiers.new('Weighted articulation','ARMATURE');mod.object=rig;mod.use_deform_preserve_volume=True;o.parent=rig
 return o

def person(n,rich=False,yun=False):
 clear()
 skin=material('warm skin',(.77,.50,.31),.48);hair=material('ink black hair',(.024,.022,.032) if not rich else (.040,.025,.021),.38);eye=material('ink eyes',(.013,.017,.025));white=material('eye whites',(.91,.9,.83));cloth=material('robe',(.045,.095,.19) if rich else (.045,.245,.20));light=material('lapel',(.16,.26,.38) if rich else (.22,.44,.37));edge=material('trim',(.72,.43,.12) if rich else (.49,.52,.34));pants=material('trousers',(.055,.075,.085));boot=material('boots',(.04,.035,.026));mud=material('wet mud',(.12,.083,.046))
 if yun:
  skin=material('porcelain warm skin',(.88,.66,.48),.47);cloth=material('moon-white silk',(.88,.91,.92),.48);light=material('pale blue silk',(.64,.80,.85),.45);edge=material('antique gold thread',(.74,.57,.23),.38,.25);pants=material('white inner robe',(.73,.83,.86),.60);boot=material('white embroidered shoes',(.90,.91,.86),.52);hair=material('silk black hair',(.025,.025,.034),.32)
 a=bpy.data.armatures.new('Rig');r=bpy.data.objects.new('Rig',a);bpy.context.collection.objects.link(r);bpy.context.view_layer.objects.active=r;r.select_set(True);r.show_in_front=True;bpy.ops.object.mode_set(mode='EDIT')
 def b(n,h,t,p=None):
  z=a.edit_bones.new(n);z.head=h;z.tail=t
  if p:z.parent=a.edit_bones[p]
 b('Root',(0,0,0),(0,0,.3));b('Pelvis',(0,0,1.07),(0,0,1.31),'Root');b('Torso',(0,0,1.31),(0,0,1.96),'Pelvis');b('Head',(0,0,1.96),(0,0,2.67),'Torso')
 for side,x in [('L',1),('R',-1)]:
  b('Arm_'+side,(.63*x,0,1.88),(.63*x,0,1.45),'Torso')
  b('Forearm_'+side,(.63*x,0,1.45),(.63*x,0,1.04),'Arm_'+side)
  b('Hand_'+side,(.63*x,0,1.04),(.63*x,0,.88),'Forearm_'+side)
  b('Leg_'+side,(.245*x,0,1.07),(.245*x,0,.60),'Pelvis')
  b('Shin_'+side,(.245*x,0,.60),(.245*x,0,.15),'Leg_'+side)
  b('Foot_'+side,(.245*x,0,.15),(.245*x,-.26,.15),'Shin_'+side)
 bpy.ops.object.mode_set(mode='OBJECT')
 def p(name,loc,dim,ma,bn,bev=.035,rot=None):return box(name,loc,dim,ma,bev,r,bn,rot)
 p('robe body',(0,0,1.60),(1.01,.57,.71),cloth,'Torso',.075)
 p('waist robe',(0,0,1.20),(1.00,.56,.25),cloth,'Pelvis',.055)
 # Cross collar, right-closing (右衽). Character faces -Y, so +X is
 # the wearer's left. The long outer left panel crosses toward -X.
 # The shorter right underlap ends beneath the long left lapel.
 # Fitted triangular inset of inner fabric instead of the old rectangular bib.
 v=[(-.253,-.317,1.935),(.253,-.317,1.935),(0,-.317,1.615),
    (-.253,-.290,1.935),(.253,-.290,1.935),(0,-.290,1.615)]
 f=[(0,2,1),(3,4,5),(0,1,4,3),(1,2,5,4),(2,0,3,5)]
 inset=bpy.data.meshes.new('V shaped inner collar');inset.from_pydata(v,[],f);inset.update()
 inset_o=bpy.data.objects.new('Mesh_inner V collar',inset);bpy.context.collection.objects.link(inset_o);inset_o.data.materials.append(light);bind(inset_o,r,'Torso')
 
 def collar_strip(name,a,b,width,y,ma):
  x=(a[0]+b[0])/2;z=(a[1]+b[1])/2
  dx=a[0]-b[0];dz=a[1]-b[1]
  p(name,(x,y,z),(width,.030,math.hypot(dx,dz)),ma,'Torso',.008,(0,math.atan2(dx,dz),0))
 collar_strip('right underlap',(-.25,1.93),(.025,1.64),.165,-.337,light)
 collar_strip('right underlap trim',(-.25,1.93),(.025,1.64),.060,-.358,edge)
 collar_strip('left outer lapel',(.25,1.93),(-.31,1.25),.18,-.374,light)
 collar_strip('left outer lapel trim',(.25,1.93),(-.31,1.25),.060,-.396,edge)
 p('waist sash',(0,0,1.16),(1.04,.62,.16),edge,'Pelvis')
 p('knot',(.22,-.345,1.15),(.18,.10,.19),light,'Pelvis',.025)
 p('head',(0,0,2.27),(.84,.70,.73),skin,'Head',.155)
 # Hair cap and individual curved locks. Distinct silhouettes for Lu and Meng.
 shine=material('hair curved highlights',(.039,.038,.05) if not rich else (.073,.042,.025),.42)
 p('hair cap',(0,.025,2.59),(.89,.735,.30),hair,'Head',.145)
 oval('hair volume',(0,.075,2.62),(.89,.72,.35),hair,r,'Head')
 p('hair back',(0,.268,2.40),(.85,.22,.55),hair,'Head',.10)
 if yun:
  oval('ornate bun',(0,.13,2.81),(.37,.32,.27),hair,r,'Head')
  oval('gold hairpin',(0,.115,2.76),(.48,.063,.054),edge,r,'Head')
  # Long sweeping hair and two slender silk-like locks.
  for side,x in [('L',1),('R',-1)]:
   lock('long hair '+side,[(.28*x,.18,2.67),(.48*x,.38,2.37),(.37*x,.46,1.80),(.26*x,.38,1.33)],[.14,.20,.14,.004],[.09,.12,.10,.003],hair,r)
   lock('side swept fringe '+side,[(.06*x,-.10,2.77),(.22*x,-.38,2.74),(.35*x,-.39,2.52),(.40*x,-.29,2.24)],[.04,.11,.10,.002],[.035,.065,.07,.002],shine,r)
   lock('loose back strand '+side,[(.08*x,.26,2.66),(.18*x,.47,2.32),(.23*x,.48,1.78),(.16*x,.46,1.47)],[.05,.105,.079,.003],[.04,.065,.05,.003],shine,r)
  oval('gold blossom',(0,-.14,2.79),(.15,.11,.12),edge,r,'Head')
 elif rich:
  oval('topknot',(0,.095,2.83),(.33,.33,.29),hair,r,'Head')
  oval('hair tie',(0,.095,2.73),(.34,.34,.12),edge,r,'Head')
  lock('fine sweep A',[(.22,-.08,2.79),(-.01,-.27,2.82),(-.23,-.42,2.68),(-.36,-.39,2.51)],[.026,.045,.035,.002],[.025,.034,.027,.002],shine,r)
  lock('swept bang A',[(.27,-.14,2.76),(.03,-.43,2.80),(-.22,-.44,2.61),(-.35,-.36,2.40)],[.085,.13,.095,.004],[.045,.065,.05,.004],hair,r)
  lock('swept bang B',[(.31,-.10,2.72),(.13,-.42,2.72),(-.04,-.43,2.57),(-.15,-.37,2.47)],[.055,.10,.074,.004],[.045,.062,.045,.003],shine,r)
  lock('swept bang C',[(.36,-.04,2.66),(.27,-.35,2.66),(.22,-.42,2.55),(.12,-.37,2.46)],[.07,.09,.055,.004],[.05,.055,.042,.003],hair,r)
 else:
  oval('topknot',(0,.095,2.83),(.33,.33,.29),hair,r,'Head')
  oval('hair tie',(0,.095,2.73),(.34,.34,.12),edge,r,'Head')
  lock('fine fringe A',[(-.19,-.07,2.80),(-.03,-.25,2.82),(.21,-.38,2.68),(.34,-.36,2.52)],[.025,.045,.035,.002],[.025,.034,.027,.002],shine,r)
  lock('fringe A',[(-.23,-.09,2.76),(-.11,-.35,2.81),(.18,-.44,2.65),(.31,-.37,2.43)],[.07,.12,.089,.004],[.04,.08,.052,.003],hair,r)
  lock('fringe B',[(-.31,-.10,2.71),(-.26,-.40,2.74),(-.08,-.44,2.63),(.04,-.39,2.46)],[.07,.115,.08,.004],[.05,.07,.052,.003],shine,r)
  lock('fringe C',[(-.31,-.12,2.67),(-.38,-.37,2.68),(-.25,-.42,2.54),(-.19,-.37,2.43)],[.065,.092,.066,.004],[.04,.065,.05,.003],hair,r)
 for side,x in [('L',1),('R',-1)]:
  p('side hair '+side,(.402*x,.065,2.47),(.12,.42,.36),hair,'Head',.056)
  oval('ear '+side,(.414*x,-.015,2.24),(.11,.19,.17),skin,r,'Head')
  lock('temple '+side,[(.32*x,.04,2.70),(.46*x,-.14,2.65),(.46*x,-.24,2.46),(.41*x,-.20,2.28)],[.08,.11,.07,.003],[.065,.085,.06,.003],hair,r)
  # Neutral visible facial features in the editable Blender model.
  oval('FacePreview_eye_'+side,(.164*x,-.352,2.32),(.13,.025,.17),eye,r,'Head')
  oval('FacePreview_glint_'+side,(.164*x-.021,-.366,2.35),(.035,.008,.04),white,r,'Head')
  p('FacePreview_brow_'+side,(.164*x,-.354,2.435),(.15,.015,.026),hair,'Head',.007)
 p('FacePreview_mouth',(0,-.355,2.12),(.13,.015,.028),eye,'Head',.008)
 for side,x in [('L',1),('R',-1)]:
  armx=.63*x
  soft_limb('flex sleeve '+side,armx,[(1.94,.105,.20),(1.89,.195,.26),(1.77,.197,.27),(1.58,.18,.235),(1.51,.17,.212),(1.45,.17,.211),(1.39,.17,.215),(1.31,.177,.23),(1.15,.19,.247),(1.07,.17,.224)],1.45,'Arm_'+side,'Forearm_'+side,cloth,r)
  p('cuff '+side,(armx,0,1.09),(.375,.49,.105),edge,'Forearm_'+side,.025)
  p('cuff silk band '+side,(armx,0,1.155),(.378,.49,.055),light,'Forearm_'+side,.014)
  p('hand '+side,(armx,0,.965),(.31,.36,.20),skin,'Hand_'+side,.054)
  p('thumb '+side,(armx-.145*x,-.075,.99),(.085,.16,.12),skin,'Hand_'+side,.028)
  legx=.245*x
  soft_limb('flex trouser '+side,legx,[(1.08,.19,.23),(1.02,.225,.245),(.84,.217,.23),(.70,.202,.214),(.65,.194,.201),(.60,.190,.201),(.54,.191,.20),(.47,.196,.209),(.31,.20,.21),(.19,.17,.18)],.60,'Leg_'+side,'Shin_'+side,pants,r)
  p('robe skirt '+side,(legx,0,.92),(.475,.52,.34),cloth,'Leg_'+side,.055)
  p('robe edge '+side,(legx,-.269,.77),(.44,.04,.052),edge,'Leg_'+side,.012)
  p('boot '+side,(legx,-.085,.145),(.45,.59,.27),boot,'Foot_'+side,.054)
  p('boot sole '+side,(legx,-.085,.031),(.455,.595,.053),light,'Foot_'+side,.013)
  if not rich and not yun:p('mud '+side,(legx,-.380,.095),(.36,.013,.10),mud,'Foot_'+side,.016)
 if yun:
  for i,x in enumerate([-.73,-.63,-.53]):
   oval('gold wrist bell '+str(i),(x,-.215,1.03),(.105,.105,.115),edge,r,'Forearm_R')
  # Robe skirts follow the thigh joints rather than locking the knees.
  for side,x in [('L',1),('R',-1)]:
   p('outer flowing robe '+side,(.245*x,.025,.85),(.50,.57,.43),cloth,'Leg_'+side,.07)
  p('white sash ribbon',(0,.315,.92),(.13,.055,.48),light,'Pelvis',.02)
 if rich:
  p('jade pendant',(.33,-.345,1.04),(.12,.06,.26),material('jade',(.07,.52,.36),.25),'Pelvis',.02)
 export(n)
person('lu_yang');person('meng_jingzhou',True);person('yun_zhi',False,True)
clear()
wood=material('deep lacquered rosewood',(.105,.045,.025),.44);wood2=material('warm sandalwood',(.27,.105,.048),.52);gold=material('brushed imperial brass',(.70,.42,.12),.3,.55);roof=material('midnight teal enamel',(.025,.10,.12),.35,.18);cloth=material('brocade blue',(.055,.14,.22),.70);red=material('woven red carpet',(.30,.055,.038),.85);black=material('dark iron',(.045,.054,.06),.4,.7);lamp=material('paper lantern glow',(.99,.65,.24),.45,0,2.7);hide=material('pearl white coat',(.82,.84,.83),.45);white=material('warm ivory muzzle',(.69,.65,.61),.5);mane=material('silver mane',(.52,.63,.66),.33);mane2=material('silver white flowing strands',(.82,.88,.90),.4);scale=material('mystic pale jade scales',(.13,.53,.42),.25,.3,.32);eyes=material('dark horse eyes',(.012,.022,.025),.2);harness=material('deep jade leather',(.025,.13,.14),.44)
car=empty('Carriage',(0,0,0));horse=empty('Horse',(0,-3.9,0))
def c(n,l,d,m,b=.04,rot=None):return box(n,l,d,m,b,car,rot=rot)
# Cabin stretches rearward: keep front step interface, add real room for three adults.
c('chassis',(0,.64,.99),(2.24,4.40,.27),wood)
c('floor',(0,.64,1.28),(2.30,4.40,.24),wood2)
for x in [-1.06,1.06]:
 for y in [-1.35,2.64]:
  c('carved gold column',(x,y,2.76),(.18,.19,2.93),gold,.045)
  for z in [1.46,1.70,4.02]:c('column collar',(x,y,z),(.26,.27,.11),wood2,.025)
c('rear wall',(0,2.62,2.51),(2.13,.14,2.26),wood2)
c('left wall',(-1.07,.64,1.69),(.15,3.97,.59),wood2)
c('right wall',(1.07,1.17,1.69),(.15,3.18,.59),wood2)
# Carved panels and window lattice on the far wall, leaving the near entry open.
for y in [-1.0,-.25,.5,1.25,2.0]:
 c('far lattice post',(-1.07,y,2.95),(.08,.065,1.55),gold,.012)
for z in [2.22,3.78]:
 c('far window trim',(-1.08,.64,z),(.10,3.92,.11),gold,.018)
for y in [-.62,.13,.88,1.63]:
 c('lattice diagonal',(-1.075,y,3.00),(.058,.075,1.60),gold,.012,(.44,0,0))
 c('lattice crossing',(-1.073,y,3.00),(.058,.075,1.60),gold,.012,(-.44,0,0))
for x in [-1.06,1.06]:
 c('side brass rail',(x,.64,1.99),(.12,3.98,.085),gold,.02)
# Three seating zones: front, rear, and far-side bench.
c('front bench',(0,-1.13,1.93),(2.05,.57,.30),wood2)
c('front cushion',(0,-1.13,2.105),(1.91,.54,.10),cloth,.04)
c('rear bench',(0,2.13,1.93),(2.05,.68,.30),wood2)
c('rear cushion',(0,2.13,2.105),(1.93,.64,.10),cloth,.04)
c('side bench',(-.87,.52,1.93),(.47,1.69,.30),wood2)
c('side cushion',(-.87,.52,2.105),(.46,1.59,.10),cloth,.04)
c('rear back cushion',(0,2.52,2.57),(1.83,.18,.65),cloth,.06)
c('front back cushion',(0,-1.42,2.51),(1.83,.14,.54),cloth,.05)
for i in range(13):c('floor plank',(0,-1.37+i*.33,1.41),(2.26,.315,.035),wood2,.008)
c('carpet',(0,.65,1.447),(1.26,2.58,.026),red,.012)
for x in [-.58,.58]:c('carpet trim',(x,.65,1.463),(.055,2.50,.01),gold,.005)
for y in [-.57,1.87]:c('carpet trim',(0,y,1.463),(1.21,.055,.01),gold,.005)
# Elegant roof with tiered eaves and upward-turned corner finials.
c('roof underside',(0,.64,4.19),(2.68,4.72,.20),roof,.05)
for x in [-.67,.67]:
 c('sloped roof',(x,.64,4.41),(1.57,4.80,.24),roof,.045,(0,.24*(1 if x>0 else -1),0))
 for y in [-1.70,2.98]:
  c('upturned eave',(x,y,4.40),(.72,.50,.18),roof,.06,(-.32 if y>0 else .32,0,0))
c('gilded ridge',(0,.64,4.64),(.27,4.97,.17),gold,.065)
for x in [-1.34,1.34]:
 c('long roof brass trim',(x,.64,4.28),(.10,4.80,.13),gold,.03)
 for y in [-1.42,2.65]:
  c('eave finial',(x,y,4.41),(.20,.20,.35),gold,.045)
  c('lantern',(x,y,3.63),(.34,.34,.48),lamp,.10);c('lantern cap',(x,y,3.91),(.42,.42,.10),gold,.02);c('lantern base',(x,y,3.35),(.42,.42,.09),gold,.02)
  c('lantern red tassel',(x,y,3.17),(.066,.066,.29),red,.022)
for y in [-.98,2.16]:
 for x in [-1.32,1.32]:
  wh=empty('Wheel_'+str(x)+'_'+str(y),(x,y,.66),car)
  cyl('rim',(x,y,.66),.68,.17,wood,'X',wh,32);cyl('wheel hub',(x*1.06,y,.66),.15,.27,gold,'X',wh)
  cyl('wheel carved face',(x*1.055,y,.66),.61,.04,wood2,'X',wh,32)
  for j in range(10):
   th=j*2*math.pi/10
   box('spoke',(x*1.085,y+.31*math.sin(th),.66+.31*math.cos(th)),(.052,.064,.60),gold,.01,wh,rot=(th,0,0))
for x in [-.69,.69]:c('hitch shaft',(x,-2.53,1.07),(.11,2.41,.12),wood)
c('upper step',(1.3,-.48,.82),(.66,.86,.13),wood2)
c('lower step',(1.77,-.48,.37),(.65,.86,.13),wood2)
for y in [-.84,-.12]:c('step support',(1.58,y,.57),(.12,.11,.68),gold,.025,(0,.35,0))
# Sculpted white spirit horse with four independently articulated knees and its own head pivot.
def h(n,l,d,m,b=.055,rot=None,parent=horse):return box(n,l,d,m,b,parent,rot=rot)
def hs(n,l,d,m,parent=horse,rot=None):
 bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=14,location=l);o=bpy.context.object;o.name=n;o.dimensions=d;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
 if rot:o.rotation_euler=rot
 o.data.materials.append(m)
 for p in o.data.polygons:p.use_smooth=True
 bpy.context.view_layer.update();w=o.matrix_world.copy();o.parent=parent;o.matrix_world=w;return o
hs('large barrel',(0,-3.99,1.72),(1.14,2.05,1.06),hide)
hs('muscular chest',(0,-4.69,1.75),(.94,.93,1.09),hide)
hs('muscular croup',(0,-3.17,1.73),(1.11,.98,1.10),hide)
hs('arched neck',(0,-4.78,2.29),(.75,.76,1.64),hide,rot=(.39,0,0))
head=empty('HorseHeadPivot',(0,-5.04,2.89),horse)
hs('noble head',(0,-5.33,3.03),(.70,.97,.68),hide,head,rot=(.34,0,0))
hs('long face',(0,-5.65,2.80),(.58,.89,.59),hide,head,rot=(.53,0,0))
hs('ivory muzzle',(0,-5.94,2.58),(.59,.57,.37),white,head)
for x in [-.23,.23]:
 hs('ear',(x,-5.09,3.48),(.22,.24,.64),hide,head,rot=(.11,0,.14*(1 if x<0 else -1)))
 hs('ear inner',(x,-5.23,3.55),(.105,.055,.34),white,head)
for x in [-.333,.333]:
 hs('glossy eye',(x,-5.44,3.06),(.079,.20,.17),eyes,head)
 hs('eye sparkle',(x*1.10,-5.48,3.10),(.025,.055,.045),mane2,head)
 hs('nostril',(x*.80,-6.11,2.63),(.07,.095,.095),eyes,head,rot=(.12,0,0))
# Forehead scales and ornate harness: distinctive original spirit steed.
for j,(x,z) in enumerate([(0,3.22),(-.17,3.10),(.17,3.10),(0,2.98)]):
 h('jade forehead scale '+str(j),(x,-5.75,z),(.15,.085,.20),scale,.042,(.25,0,.25 if x>0 else -.25),head)
h('gold brow crest',(0,-5.66,3.34),(.40,.075,.115),gold,.03,(-.10,0,0),head)
for x in [-.32,.32]:
 h('bridle cheek',(x,-5.69,2.82),(.065,.085,.52),harness,.022,(.55,0,0),head)
 h('bridle stud',(x,-5.76,2.89),(.095,.085,.09),gold,.025,(-.18,0,0),head)
h('nose band',(0,-6.03,2.72),(.65,.07,.105),harness,.025,(.10,0,0),head)
h('nose band gold',(0,-6.08,2.72),(.25,.03,.06),gold,.014,(.10,0,0),head)
for j in range(8):
 hs('flowing silver mane',(0,-4.90+j*.095,3.10-j*.115),(.43,.48,.56),mane2 if j%3 else mane,horse,rot=(-.30,0,0))
for j in range(4):
 hs('silver forelock',((j-1.5)*.105,-5.53,3.37-j*.025),(.16,.52,.28),mane2,head,rot=(-.35,0,.26))
tail=empty('HorseTailPivot',(0,-3.07,1.91),horse)
for j in range(7):hs('flowing tail',(math.sin(j*.52)*.12,-2.9+j*.07,1.83-j*.19),(.30-j*.023,.47-j*.025,.56),mane2 if j%2 else mane,tail,rot=(-.36,0,.08))
h('saddle blanket',(0,-4.02,2.19),(1.12,.94,.13),harness,.045)
h('saddle trim',(0,-4.02,2.27),(1.10,.87,.075),gold,.027)
for x in [-.51,.51]:
 h('chest harness',(x,-4.67,1.91),(.10,.52,.13),harness,.03,(.14,0,0))
 h('chest gold buckle',(x,-4.86,1.94),(.14,.12,.16),gold,.03)
for x in [-.40,.40]:
 for y in [-4.64,-3.25]:
  tag=str(x)+'_'+str(y)
  pivot=empty('HoofLeg_'+tag,(x,y,1.48),horse)
  hs('upper leg',(x,y,1.15),(.36,.39,.80),hide,pivot)
  knee=empty('HoofKnee_'+tag,(x,y,.87),pivot)
  hs('fetlock',(x,y,.54),(.24,.26,.70),hide,knee)
  h('dark hoof',(x,y-.035,.16),(.28,.37,.28),black,.045,parent=knee)
export('carriage_horse')
